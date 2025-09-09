// A small image file for ping test, add random query string to prevent caching
const PING_RESOURCE = `/favicon.ico?r=${Math.random()}`;
// A large file for download speed test
const DOWNLOAD_RESOURCE = `https://proof.ovh.net/files/10Mb.dat?r=${Math.random()}`;
const DOWNLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

// Size of data to generate and upload for the upload speed test
const UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
// We don't have a backend, so we'll post to the same origin and expect it to fail,
// but the browser will still measure the upload time.
const UPLOAD_RESOURCE = `/`;

export const measurePing = async (): Promise<number> => {
  const startTime = performance.now();
  await fetch(PING_RESOURCE, { method: 'HEAD', cache: 'no-store' });
  const endTime = performance.now();
  return Math.round(endTime - startTime);
};

export const measureDownloadSpeed = async (onProgress: (speed: number) => void): Promise<number> => {
  const startTime = performance.now();
  const response = await fetch(DOWNLOAD_RESOURCE, { cache: 'no-store' });
  await response.blob(); // Wait for the download to complete
  const endTime = performance.now();
  const durationInSeconds = (endTime - startTime) / 1000;
  
  if (durationInSeconds === 0) return 0;

  // Speed in Megabits per second
  const speedMbps = (DOWNLOAD_SIZE_BYTES * 8) / (durationInSeconds * 1000 * 1000);
  onProgress(speedMbps); // Final update
  return speedMbps;
};


export const measureUploadSpeed = async (onProgress: (speed: number) => void): Promise<number> => {
  const data = new Blob([new Uint8Array(UPLOAD_SIZE_BYTES)], { type: 'application/octet-stream' });
  const startTime = performance.now();

  try {
    await fetch(UPLOAD_RESOURCE, {
      method: 'POST',
      body: data,
    });
  } catch (e) {
    // We expect this to fail, as we don't have a server to handle the upload.
    // The browser has still spent time sending the data.
  }

  const endTime = performance.now();
  const durationInSeconds = (endTime - startTime) / 1000;
  
  if (durationInSeconds === 0) return 0;
  
  // Speed in Megabits per second
  const speedMbps = (UPLOAD_SIZE_BYTES * 8) / (durationInSeconds * 1000 * 1000);
  onProgress(speedMbps); // Final update
  return speedMbps;
};
