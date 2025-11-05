// Safe audio notification manager

class AudioManager {
  private audioContext: AudioContext | null = null;
  private userInteracted = false;
  private pendingNotifications: Array<() => void> = [];

  constructor() {
    this.initializeUserInteractionDetection();
  }

  private initializeUserInteractionDetection() {
    const enableAudio = () => {
      this.userInteracted = true;
      this.initializeAudioContext();
      this.playPendingNotifications();
      
      // Remove listeners after first interaction
      document.removeEventListener('click', enableAudio);
      document.removeEventListener('keydown', enableAudio);
      document.removeEventListener('touchstart', enableAudio);
    };

    document.addEventListener('click', enableAudio);
    document.addEventListener('keydown', enableAudio);
    document.addEventListener('touchstart', enableAudio);
  }

  private initializeAudioContext() {
    try {
      const WebkitAudioContext = (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      const Ctor = window.AudioContext || WebkitAudioContext;
      if (!Ctor) {
        throw new Error('No AudioContext available');
      }
      this.audioContext = new Ctor();
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
    } catch (error) {
      console.log('AudioContext not available:', error);
    }
  }

  private playPendingNotifications() {
    this.pendingNotifications.forEach(notification => {
      try {
        notification();
      } catch (error) {
        console.log('Failed to play pending notification:', error);
      }
    });
    this.pendingNotifications = [];
  }

  playNotification(type: 'success' | 'error' | 'warning' | 'info' = 'info') {
    const playAudio = () => {
      if (!this.audioContext || this.audioContext.state !== 'running') {
        return;
      }

      try {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // Different frequencies for different notification types
        const frequencies = {
          success: 800,
          error: 400,
          warning: 600,
          info: 500
        };

        oscillator.frequency.setValueAtTime(frequencies[type], this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
      } catch (error) {
        console.log('Audio notification failed:', error);
      }
    };

    if (this.userInteracted && this.audioContext) {
      playAudio();
    } else {
      this.pendingNotifications.push(playAudio);
    }
  }

  // Safe audio element creation and playback
  createAudioElement(src: string): HTMLAudioElement | null {
    try {
      const audio = new Audio(src);
      audio.volume = 0.3;
      
      // Override play method to handle autoplay restrictions
      const originalPlay = audio.play.bind(audio);
      audio.play = () => {
        if (!this.userInteracted) {
          console.log('Audio playback requires user interaction');
          return Promise.resolve();
        }
        
        return originalPlay().catch(error => {
          if (error.name === 'NotAllowedError') {
            console.log('Audio autoplay blocked - user interaction required');
            return Promise.resolve();
          }
          throw error;
        });
      };

      return audio;
    } catch (error) {
      console.log('Failed to create audio element:', error);
      return null;
    }
  }

  isAudioEnabled(): boolean {
    return this.userInteracted && this.audioContext !== null;
  }

  cleanup() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.pendingNotifications = [];
  }
}

export const audioManager = new AudioManager();
export default audioManager;
