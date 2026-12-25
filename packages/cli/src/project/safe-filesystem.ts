import { constants, type Stats } from "node:fs";
import {
  lstat,
  open,
  realpath,
  type FileHandle,
} from "node:fs/promises";
import path from "node:path";

export interface OpenVerifiedFile {
  target: string;
  handle: FileHandle;
  stats: Stats;
}

function isErrno(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

function assertContained(root: string, target: string, relativeTarget: string) {
  const relativePath = path.relative(root, target);
  if (
    !relativePath ||
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error(`Unsafe registry target resolves outside the project: ${relativeTarget}`);
  }
}

function assertSameFile(first: Stats, second: Stats, relativeTarget: string) {
  if (
    !first.isFile() ||
    !second.isFile() ||
    first.dev !== second.dev ||
    first.ino === 0 ||
    second.ino === 0 ||
    first.ino !== second.ino
  ) {
    throw new Error(
      `Unsafe removal target changed while being verified: ${relativeTarget}`
    );
  }
}

export async function resolveTarget(
  root: string,
  relativeTarget: string
): Promise<string> {
  const rootPath = path.resolve(root);
  const absoluteTarget = path.resolve(rootPath, relativeTarget);
  const relativePath = path.relative(rootPath, absoluteTarget);
  if (
    !relativePath ||
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error(`Unsafe registry target: ${relativeTarget}`);
  }

  let currentPath = rootPath;
  for (const segment of relativePath.split(path.sep)) {
    currentPath = path.join(currentPath, segment);
    try {
      if ((await lstat(currentPath)).isSymbolicLink()) {
        throw new Error(
          `Unsafe registry target traverses a symbolic link: ${relativeTarget}`
        );
      }
    } catch (error) {
      if (isErrno(error, "ENOENT")) break;
      throw error;
    }
  }

  return absoluteTarget;
}

export async function openNoFollowForRead(filePath: string): Promise<FileHandle> {
  const noFollow = constants.O_NOFOLLOW ?? 0;
  return open(filePath, constants.O_RDONLY | noFollow);
}

export async function openVerifiedFileForRemoval(
  root: string,
  relativeTarget: string
): Promise<OpenVerifiedFile | null> {
  const target = await resolveTarget(root, relativeTarget);
  let beforeOpen: Stats;
  try {
    beforeOpen = await lstat(target);
  } catch (error) {
    if (isErrno(error, "ENOENT")) return null;
    throw error;
  }
  if (beforeOpen.isSymbolicLink() || !beforeOpen.isFile()) {
    throw new Error(
      `Unsafe removal target is not a regular file: ${relativeTarget}`
    );
  }

  const realRoot = await realpath(root);
  const realTarget = await realpath(target);
  assertContained(realRoot, realTarget, relativeTarget);

  const handle = await openNoFollowForRead(target);
  try {
    const openedStats = await handle.stat();
    assertSameFile(beforeOpen, openedStats, relativeTarget);

    await resolveTarget(root, relativeTarget);
    const afterOpenStats = await lstat(target);
    assertSameFile(openedStats, afterOpenStats, relativeTarget);
    const afterOpenTarget = await realpath(target);
    assertContained(realRoot, afterOpenTarget, relativeTarget);

    return { target, handle, stats: openedStats };
  } catch (error) {
    await handle.close();
    if (isErrno(error, "ELOOP")) {
      throw new Error(
        `Unsafe removal target became a symbolic link: ${relativeTarget}`
      );
    }
    throw error;
  }
}

export async function revalidateRemovalTarget(
  root: string,
  relativeTarget: string,
  file: OpenVerifiedFile
): Promise<void> {
  const target = await resolveTarget(root, relativeTarget);
  const currentStats = await lstat(target);
  assertSameFile(file.stats, currentStats, relativeTarget);

  const realRoot = await realpath(root);
  const realTarget = await realpath(target);
  assertContained(realRoot, realTarget, relativeTarget);

  const openStats = await file.handle.stat();
  assertSameFile(file.stats, openStats, relativeTarget);
  if (
    file.stats.size !== currentStats.size ||
    file.stats.mtimeMs !== currentStats.mtimeMs ||
    file.stats.ctimeMs !== currentStats.ctimeMs
  ) {
    throw new Error(
      `Refusing to remove file changed during verification: ${relativeTarget}`
    );
  }
}
