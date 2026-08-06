export interface CameraDevice {
  deviceId: string;
  label: string;
}

class CameraService {
  private stream: MediaStream | null = null;

  async getDevices(): Promise<CameraDevice[]> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter((d) => d.kind === 'videoinput');
      return videoDevices.map((d, index) => ({
        deviceId: d.deviceId,
        label: d.label || `Camera ${index + 1}`,
      }));
    } catch (err) {
      console.error('Error enumerating camera devices:', err);
      return [];
    }
  }

  async startCamera(
    videoElement: HTMLVideoElement,
    deviceId?: string | null
  ): Promise<MediaStream> {
    this.stopCamera();

    const constraints: MediaStreamConstraints = {
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: deviceId ? undefined : 'user',
        deviceId: deviceId ? { exact: deviceId } : undefined,
      },
      audio: false,
    };

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoElement.srcObject = this.stream;
      await videoElement.play();
      return this.stream;
    } catch (error) {
      console.warn('Falling back to default video constraints:', error);
      // Fallback constraint if exact deviceId failed
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      videoElement.srcObject = this.stream;
      await videoElement.play();
      return this.stream;
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
  }

  isStreaming(): boolean {
    return !!this.stream && this.stream.active;
  }
}

export const cameraService = new CameraService();
