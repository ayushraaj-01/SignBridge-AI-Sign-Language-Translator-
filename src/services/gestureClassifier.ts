import { Landmark, DetectedSign } from '../types';

export class GestureClassifier {
  private frameHistory: { sign: string; confidence?: number }[] = [];
  private historySize = 4; // Requires steady 3-frame hold for intentional sign recognition
  private lastRecognizedSign: string | null = null;
  private lastRecognizedTime: number = 0;
  private cooldownMs: number = 800;

  private dist(p1: Landmark, p2: Landmark): number {
    return Math.sqrt(
      Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2) + Math.pow((p1.z || 0) - (p2.z || 0), 2)
    );
  }

  // Normalizes landmark scale by wrist-to-middle-MCP distance
  private getScaleFactor(landmarks: Landmark[]): number {
    if (!landmarks || landmarks.length < 21) return 1.0;
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const distance = this.dist(wrist, middleMcp);
    return distance > 0 ? distance : 1.0;
  }

  public classifyGesture(
    landmarks: Landmark[],
    language: 'ISL' | 'ASL' = 'ISL'
  ): DetectedSign | null {
    if (!landmarks || landmarks.length < 21) return null;

    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const indexMcp = landmarks[5];
    const middleTip = landmarks[12];
    const middleMcp = landmarks[9];
    const ringTip = landmarks[16];
    const ringMcp = landmarks[13];
    const pinkyTip = landmarks[20];
    const pinkyMcp = landmarks[17];

    const scaleFactor = this.getScaleFactor(landmarks);

    // Orientation-independent finger extension ratios (wrist-to-tip vs wrist-to-MCP)
    const indexExtensionRatio = this.dist(indexTip, wrist) / (this.dist(indexMcp, wrist) || 1);
    const middleExtensionRatio = this.dist(middleTip, wrist) / (this.dist(middleMcp, wrist) || 1);
    const ringExtensionRatio = this.dist(ringTip, wrist) / (this.dist(ringMcp, wrist) || 1);
    const pinkyExtensionRatio = this.dist(pinkyTip, wrist) / (this.dist(pinkyMcp, wrist) || 1);
    const thumbExtensionRatio = this.dist(thumbTip, wrist) / (this.dist(indexMcp, wrist) || 1);

    const isIndexExtended = indexExtensionRatio > 1.15;
    const isMiddleExtended = middleExtensionRatio > 1.15;
    const isRingExtended = ringExtensionRatio > 1.15;
    const isPinkyExtended = pinkyExtensionRatio > 1.08;
    const isThumbExtended = thumbExtensionRatio > 1.02;

    // Curved finger check (for DOCTOR, C-shape, curved gesture where fingers bend forward)
    const isIndexCurved = indexExtensionRatio > 0.85 && indexExtensionRatio <= 1.25;
    const isMiddleCurved = middleExtensionRatio > 0.85 && middleExtensionRatio <= 1.25;

    // Tip-to-tip normalized distances
    const thumbIndexDist = this.dist(thumbTip, indexTip) / scaleFactor;
    const indexMiddleDist = this.dist(indexTip, middleTip) / scaleFactor;
    const thumbMiddleDist = this.dist(thumbTip, middleTip) / scaleFactor;
    const tipsClusteredDist =
      (this.dist(thumbTip, indexTip) +
        this.dist(thumbTip, middleTip) +
        this.dist(thumbTip, ringTip)) /
      (3 * scaleFactor);

    let rawName: string | null = null;
    let category: DetectedSign['category'] = 'Daily';

    // --- Sign Detection Rules ---

    // 1. I LOVE YOU (ASL: Thumb, Index, Pinky extended; Middle & Ring down)
    if (
      isThumbExtended &&
      isIndexExtended &&
      isPinkyExtended &&
      !isMiddleExtended &&
      !isRingExtended
    ) {
      rawName = 'I LOVE YOU';
      category = 'Expression';
    }
    // 2. OK (Thumb & Index tips touching; Middle, Ring, Pinky extended)
    else if (
      thumbIndexDist < 0.45 &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended
    ) {
      rawName = 'OK';
      category = 'Daily';
    }
    // 3. HELLO / PLEASE / STOP / THANK YOU (Open hand with 4 or 5 fingers extended)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended
    ) {
      rawName = 'HELLO / THANK YOU / PLEASE / STOP';
      category = 'Greeting';
    }
    // 4. DOCTOR (Index & Middle curved or extended together, Ring & Pinky down/relaxed)
    else if (
      (isIndexCurved || isIndexExtended) &&
      (isMiddleCurved || isMiddleExtended) &&
      indexMiddleDist <= 0.22 &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'DOCTOR';
      category = 'Emergency';
    }
    // 5. PEACE / VICTORY (Index & Middle extended in V shape, Ring & Pinky down)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      indexMiddleDist > 0.22 &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'PEACE / VICTORY';
      category = 'Expression';
    }
    // 6. WHERE / NUMBER 1 (Only Index extended upright)
    else if (
      isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'WHERE / NUMBER 1';
      category = 'Question';
    }
    // 7. YES / THUMBS UP (Thumb extended, all other fingers folded into fist)
    else if (
      isThumbExtended &&
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'YES';
      category = 'Daily';
    }
    // 8. NO (Index & Middle pinched or folded with thumb)
    else if (
      !isRingExtended &&
      !isPinkyExtended &&
      thumbIndexDist < 0.45 &&
      thumbMiddleDist < 0.45
    ) {
      rawName = 'NO';
      category = 'Daily';
    }
    // 9. HELP (Thumb & Pinky extended or fist)
    else if (
      isThumbExtended &&
      isPinkyExtended &&
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended
    ) {
      rawName = 'HELP';
      category = 'Emergency';
    }
    // 10. WATER (Index, Middle, Ring extended upright AND Pinky tucked)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'WATER';
      category = 'Daily';
    }
    // 11. FOOD / EAT (All fingertips clustered touching thumb tip)
    else if (
      tipsClusteredDist < 0.5 &&
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'FOOD';
      category = 'Daily';
    }

    if (!rawName) return null;

    return {
      name: rawName,
      category,
      timestamp: Date.now(),
    };
  }

  // Stabilization: filters noisy frame predictions and requires steady hold
  public processPredictionWithStabilization(
    detection: DetectedSign | null,
    onStableRecognized: (sign: DetectedSign) => void,
    onStatusChange: (status: { state: 'detecting' | 'holding' | 'recognized' | 'idle'; progress: number; currentSign?: string }) => void
  ) {
    const now = Date.now();

    if (!detection) {
      this.frameHistory = [];
      onStatusChange({ state: 'idle', progress: 0 });
      return;
    }

    this.frameHistory.push({ sign: detection.name });
    if (this.frameHistory.length > this.historySize) {
      this.frameHistory.shift();
    }

    // Count frequency of top detected sign in recent frames
    const counts: Record<string, number> = {};
    this.frameHistory.forEach((item) => {
      counts[item.sign] = (counts[item.sign] || 0) + 1;
    });

    let topSign = detection.name;
    let maxCount = 0;
    Object.entries(counts).forEach(([signName, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topSign = signName;
      }
    });

    const agreementRatio = maxCount / this.frameHistory.length;

    if (agreementRatio < 0.33) {
      onStatusChange({ state: 'detecting', progress: Math.round(agreementRatio * 100), currentSign: topSign });
      return;
    }

    // Holding sign state
    const holdProgress = Math.min(100, Math.round((maxCount / this.historySize) * 100));

    if (maxCount >= 3) {
      // Check cooldown to avoid repeating the exact same sign repeatedly
      if (this.lastRecognizedSign === topSign && now - this.lastRecognizedTime < this.cooldownMs) {
        onStatusChange({ state: 'holding', progress: 100, currentSign: topSign });
        return;
      }

      this.lastRecognizedSign = topSign;
      this.lastRecognizedTime = now;

      onStatusChange({ state: 'recognized', progress: 100, currentSign: topSign });
      onStableRecognized(detection);
    } else {
      onStatusChange({ state: 'holding', progress: holdProgress, currentSign: topSign });
    }
  }

  public resetCooldown() {
    this.lastRecognizedSign = null;
    this.lastRecognizedTime = 0;
  }
}

export const gestureClassifier = new GestureClassifier();
