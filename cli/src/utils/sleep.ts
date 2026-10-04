export const sleep = (waitTime: number): Promise<void> => {
    if (!Number.isSafeInteger(waitTime)) return Promise.resolve();

    return new Promise<void>((resolve) => setTimeout(resolve, waitTime));
}
