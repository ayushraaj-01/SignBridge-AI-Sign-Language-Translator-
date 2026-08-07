import { Landmark, DetectedSign } from '../types';

export class GestureClassifier {
  private frameHistory: { sign: string; confidence?: number }[] = [];
  private historySize = 8;
  private lastRecognizedSign: string | null = null;
  private lastRecognizedTime: number = 0;
  private cooldownMs: number = 1200; // Cooldown to avoid duplicate letter insertion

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

    // Finger extensions based on distance from wrist relative to MCP
    const isIndexExtended =
      this.dist(indexTip, wrist) > this.dist(indexMcp, wrist) * 1.25 &&
      indexTip.y < indexMcp.y + 0.05;

    const isMiddleExtended =
      this.dist(middleTip, wrist) > this.dist(middleMcp, wrist) * 1.25 &&
      middleTip.y < middleMcp.y + 0.05;

    const isRingExtended =
      this.dist(ringTip, wrist) > this.dist(ringMcp, wrist) * 1.25 &&
      ringTip.y < ringMcp.y + 0.05;

    const isPinkyExtended =
      this.dist(pinkyTip, wrist) > this.dist(pinkyMcp, wrist) * 1.25 &&
      pinkyTip.y < pinkyMcp.y + 0.05;

    const isThumbExtended = this.dist(thumbTip, wrist) > this.dist(indexMcp, wrist) * 1.1;

    // Tip-to-tip normalized distances
    const thumbIndexDist = this.dist(thumbTip, indexTip) / scaleFactor;
    const indexMiddleDist = this.dist(indexTip, middleTip) / scaleFactor;
    const thumbMiddleDist = this.dist(thumbTip, middleTip) / scaleFactor;
    const thumbPinkyDist = this.dist(thumbTip, pinkyTip) / scaleFactor;
    const tipsClusteredDist =
      (this.dist(thumbTip, indexTip) +
        this.dist(thumbTip, middleTip) +
        this.dist(thumbTip, ringTip)) /
      (3 * scaleFactor);

    let rawName: string | null = null;
    let category: DetectedSign['category'] = 'Daily';
    let confidence = 0.85;

    // --- Sign Detection Rules ---

    // 1. HELLO / FIVE (All 5 fingers fully extended upright)
    if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended &&
      isThumbExtended &&
      indexMiddleDist > 0.2
    ) {
      rawName = 'HELLO';
      category = 'Greeting';
      confidence = 0.96;
    }
    // 2. STOP (Fingers together extended)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended &&
      indexMiddleDist <= 0.25
    ) {
      rawName = 'STOP';
      category = 'Emergency';
      confidence = 0.93;
    }
    // 3. I LOVE YOU (ASL: Thumb, Index, Pinky extended; Middle & Ring down)
    else if (
      isThumbExtended &&
      isIndexExtended &&
      isPinkyExtended &&
      !isMiddleExtended &&
      !isRingExtended
    ) {
      rawName = 'I LOVE YOU';
      category = 'Expression';
      confidence = 0.97;
    }
    // 4. OK (Thumb & Index tips touching; Middle, Ring, Pinky extended)
    else if (
      thumbIndexDist < 0.35 &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended &&
      !isIndexExtended
    ) {
      rawName = 'OK';
      category = 'Daily';
      confidence = 0.94;
    }
    // 5. PEACE / VICTORY / NUMBER 2 (Index & Middle extended V shape; Ring, Pinky, Thumb down)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended &&
      indexMiddleDist > 0.25
    ) {
      rawName = 'PEACE';
      category = 'Expression';
      confidence = 0.95;
    }
    // 6. NUMBER 1 / WHERE (Only Index extended upright)
    else if (
      isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended &&
      !isThumbExtended
    ) {
      rawName = language === 'ISL' ? 'WHERE' : 'NUMBER 1';
      category = language === 'ISL' ? 'Question' : 'Number';
      confidence = 0.92;
    }
    // 7. YES / LIKE / THUMBS UP (Thumb extended up, all fingers curled into fist)
    else if (
      isThumbExtended &&
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended &&
      thumbTip.y < indexMcp.y
    ) {
      rawName = 'YES';
      category = 'Daily';
      confidence = 0.95;
    }
    // 8. NO (Index, Middle, Thumb pinched together pointing forward/down)
    else if (
      !isRingExtended &&
      !isPinkyExtended &&
      thumbIndexDist < 0.4 &&
      thumbMiddleDist < 0.4 &&
      (isIndexExtended || isMiddleExtended)
    ) {
      rawName = 'NO';
      category = 'Daily';
      confidence = 0.91;
    }
    // 9. THANK YOU (Flat hand extended moving forward)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended &&
      thumbTip.y > indexMcp.y &&
      wrist.y > indexTip.y
    ) {
      rawName = 'THANK YOU';
      category = 'Greeting';
      confidence = 0.92;
    }
    // 10. HELP (Fist resting over thumb/upward hand)
    else if (
      isThumbExtended &&
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      isPinkyExtended
    ) {
      rawName = 'HELP';
      category = 'Emergency';
      confidence = 0.94;
    }
    // 11. WATER (Index, Middle, Ring extended upright 'W' shape)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      !isPinkyExtended &&
      !isThumbExtended
    ) {
      rawName = 'WATER';
      category = 'Daily';
      confidence = 0.93;
    }
    // 12. FOOD / EAT (All fingertips clustered touching thumb tip)
    else if (
      tipsClusteredDist < 0.45 &&
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      rawName = 'FOOD';
      category = 'Daily';
      confidence = 0.89;
    }
    // 13. DOCTOR (Curved index/middle hand)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended &&
      indexMiddleDist <= 0.2
    ) {
      rawName = 'DOCTOR';
      category = 'Emergency';
      confidence = 0.88;
    }
    // 14. PLEASE (Open hand near chest)
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended &&
      isThumbExtended &&
      thumbPinkyDist > 0.8
    ) {
      rawName = 'PLEASE';
      category = 'Greeting';
      confidence = 0.90;
    }

    if (!rawName) return null;

    return {
      name: rawName,
      category,
      confidence: Math.round(confidence * 100),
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

    this.frameHistory.push({ sign: detection.name, confidence: detection.confidence });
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

    if (agreementRatio < 0.6) {
      onStatusChange({ state: 'detecting', progress: Math.round(agreementRatio * 100), currentSign: topSign });
      return;
    }

    // Holding sign state
    const holdProgress = Math.min(100, Math.round((maxCount / this.historySize) * 100));

    if (maxCount >= this.historySize - 1) {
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
