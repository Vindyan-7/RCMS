import { ROBOX_PRICING } from "@/config/robox-pricing";

export interface RoboxPassData {
  teamCode: string;
  teamName: string;
  day2Events: string[];
  member1Name: string;
  member1Roll: string;
  member2Name?: string | null;
  member2Roll?: string | null;
  member3Name?: string | null;
  member3Roll?: string | null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderRoboxPassCanvas(data: RoboxPassData): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // 1. Background Card with Rounded Corners
  drawRoundedRect(ctx, 20, 20, 1160, 680, 28);
  const gradient = ctx.createLinearGradient(20, 20, 1180, 700);
  gradient.addColorStop(0, "#090d16");
  gradient.addColorStop(0.5, "#0f172a");
  gradient.addColorStop(1, "#1e293b");
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Subtle Watermark SVCE Text
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.font = "bold 140px sans-serif";
  ctx.fillText("SVCE", 720, 320);

  // 3. Top Header: Event Title & Badges
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("ROBOX 2026", 60, 85);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px sans-serif";
  ctx.fillText("ANNUAL FLAGSHIP ROBOTICS TOURNAMENT • OPEN AUDITORIUM", 60, 115);

  // Verified Badge
  drawRoundedRect(ctx, 960, 55, 180, 42, 21);
  ctx.fillStyle = "rgba(16, 185, 129, 0.15)";
  ctx.fill();
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("✓ CONFIRMED", 995, 82);

  // 4. Divider Line
  ctx.beginPath();
  ctx.moveTo(60, 145);
  ctx.lineTo(1140, 145);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.closePath();

  // 5. Team Code Box
  drawRoundedRect(ctx, 60, 175, 420, 110, 18);
  ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px sans-serif";
  ctx.fillText("OFFICIAL TEAM IDENTIFIER", 85, 205);

  ctx.fillStyle = "#f59e0b";
  ctx.font = data.teamCode.length > 14 ? "bold 34px monospace" : "bold 38px monospace";
  ctx.fillText(data.teamCode, 85, 255);

  // 6. Team Details (Right Column)
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("TEAM NAME", 520, 195);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(data.teamName, 520, 230);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("TOURNAMENT DATES & VENUE", 520, 270);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("11–12 December 2026 • SVCE Open Auditorium, Tirupati", 520, 295);

  // 7. Registered Tracks Section
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("CONFIRMED COMPETITION TRACKS", 60, 335);

  const tracks = [
    "Robo Rush (Day 1)",
    ...data.day2Events.map((t) =>
      t === "robo_maze" ? "Robo Maze (Day 2)" : "Robo Soccer (Day 2)"
    ),
  ];
  let trackX = 60;
  ctx.font = "bold 14px sans-serif";
  tracks.forEach((track) => {
    const textWidth = ctx.measureText(track).width + 36;
    drawRoundedRect(ctx, trackX, 355, textWidth, 40, 12);
    ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(track, trackX + 18, 380);
    trackX += textWidth + 16;
  });

  // 8. Team Roster Box
  drawRoundedRect(ctx, 60, 420, 1080, 125, 16);
  ctx.fillStyle = "rgba(30, 41, 59, 0.6)";
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px sans-serif";
  ctx.fillText("REGISTERED TEAM ROSTER", 85, 445);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(`1. ${data.member1Name} (${data.member1Roll}) - Team Leader`, 85, 472);

  if (data.member2Name) {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`2. ${data.member2Name} (${data.member2Roll || ""})`, 85, 502);
  }
  if (data.member3Name) {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`3. ${data.member3Name} (${data.member3Roll || ""})`, 85, 532);
  }

  // 9. Member Cashback Alert Card
  drawRoundedRect(ctx, 60, 565, 1080, 50, 12);
  ctx.fillStyle = "rgba(245, 158, 11, 0.1)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = "14px sans-serif";
  ctx.fillText(
    `⭐ Robotics Club Member Cashback: Visit desk on Dec 11 with member ID to receive your ₹${ROBOX_PRICING.MEMBER_CASHBACK} rebate.`,
    85,
    596
  );

  // 10. Watermark Footer
  ctx.fillStyle = "#64748b";
  ctx.font = "13px sans-serif";
  ctx.fillText(
    "Official Entry Pass • Sri Venkateswara College of Engineering (Autonomous), Tirupati • Organised by SVCE Robotics Club",
    60,
    650
  );

  return canvas;
}

export async function generateRoboxPassBlob(data: RoboxPassData): Promise<Blob | null> {
  try {
    const canvas = renderRoboxPassCanvas(data);
    if (!canvas) return null;
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png", 1.0);
    });
  } catch (err) {
    console.error("Failed to generate ticket blob:", err);
    return null;
  }
}

export function downloadRoboxPassPng(data: RoboxPassData): boolean {
  try {
    const canvas = renderRoboxPassCanvas(data);
    if (!canvas) return false;
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `ROBOX_2026_${data.teamCode}.png`;
    a.click();
    return true;
  } catch (err) {
    console.error("Error generating canvas badge", err);
    return false;
  }
}

export interface RoboxPendingReceiptData extends RoboxPassData {
  upiTransactionId?: string | null;
  totalAmount?: number;
}

export function renderRoboxPendingReceiptCanvas(
  data: RoboxPendingReceiptData
): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  drawRoundedRect(ctx, 20, 20, 1160, 680, 28);
  const gradient = ctx.createLinearGradient(20, 20, 1180, 700);
  gradient.addColorStop(0, "#090d16");
  gradient.addColorStop(0.5, "#0f172a");
  gradient.addColorStop(1, "#1e293b");
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.font = "bold 140px sans-serif";
  ctx.fillText("SVCE", 720, 320);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("ROBOX 2026", 60, 85);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px sans-serif";
  ctx.fillText("REGISTRATION SUBMISSION RECEIPT • PAYMENT UNDER VERIFICATION", 60, 115);

  // Pending Verification Badge (Amber)
  drawRoundedRect(ctx, 880, 55, 260, 42, 21);
  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("⏳ PENDING VERIFICATION", 910, 81);

  ctx.beginPath();
  ctx.moveTo(60, 145);
  ctx.lineTo(1140, 145);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.closePath();

  // Team Code Box
  drawRoundedRect(ctx, 60, 175, 420, 110, 18);
  ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px sans-serif";
  ctx.fillText("TEAM REFERENCE CODE", 85, 205);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 38px monospace";
  ctx.fillText(data.teamCode, 85, 255);

  // Team Name & UTR
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("TEAM NAME", 520, 195);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(data.teamName, 520, 230);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("SUBMITTED UPI UTR & AMOUNT", 520, 268);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 17px monospace";
  ctx.fillText(
    `${data.upiTransactionId || "N/A"}  •  ₹${data.totalAmount || 0}.00`,
    520,
    295
  );

  // Selected Tracks
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("SELECTED COMPETITION TRACKS", 60, 335);

  const tracks = [
    "Robo Rush (Day 1)",
    ...data.day2Events.map((t) =>
      t === "robo_maze" ? "Robo Maze (Day 2)" : "Robo Soccer (Day 2)"
    ),
  ];
  let trackX = 60;
  ctx.font = "bold 14px sans-serif";
  tracks.forEach((track) => {
    const textWidth = ctx.measureText(track).width + 36;
    drawRoundedRect(ctx, trackX, 355, textWidth, 40, 12);
    ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(track, trackX + 18, 380);
    trackX += textWidth + 16;
  });

  // Roster
  drawRoundedRect(ctx, 60, 420, 1080, 125, 16);
  ctx.fillStyle = "rgba(30, 41, 59, 0.6)";
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px sans-serif";
  ctx.fillText("TEAM ROSTER", 85, 445);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(`1. ${data.member1Name} (${data.member1Roll}) - Team Leader`, 85, 472);

  if (data.member2Name) {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`2. ${data.member2Name} (${data.member2Roll || ""})`, 85, 502);
  }
  if (data.member3Name) {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`3. ${data.member3Name} (${data.member3Roll || ""})`, 85, 532);
  }

  // Verification Notice
  drawRoundedRect(ctx, 60, 565, 1080, 50, 12);
  ctx.fillStyle = "rgba(59, 130, 246, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(59, 130, 246, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#bfdbfe";
  ctx.font = "14px sans-serif";
  ctx.fillText(
    `ℹ Once verified by Robotics Club Admin, search "${data.teamCode}" at robotics-beta-ashen.vercel.app/robox to download your Official Confirmed Pass.`,
    85,
    596
  );

  ctx.fillStyle = "#64748b";
  ctx.font = "13px sans-serif";
  ctx.fillText(
    "Submission Acknowledgement Receipt (Not Final Entry Pass) • SVCE Robotics Club, Tirupati",
    60,
    650
  );

  return canvas;
}

export function downloadRoboxPendingReceiptPng(data: RoboxPendingReceiptData): boolean {
  try {
    const canvas = renderRoboxPendingReceiptCanvas(data);
    if (!canvas) return false;
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `ROBOX_2026_Receipt_${data.teamCode}.png`;
    a.click();
    return true;
  } catch (err) {
    console.error("Error generating pending receipt PNG", err);
    return false;
  }
}

export async function shareRoboxPassOnWhatsApp(
  data: RoboxPassData,
  pregeneratedBlob?: Blob | null,
  pregeneratedFile?: File | null
): Promise<{ toastMessage: string }> {
  const tracksText = `Robo Rush + ${data.day2Events
    .map((t) => (t === "robo_maze" ? "Robo Maze" : "Robo Soccer"))
    .join(" + ")}`;
  const eventUrl = "https://robotics-beta-ashen.vercel.app/robox";
  const caption =
    `🔥 *Our team is officially confirmed for ROBOX 2026!* 🤖🎉\n\n` +
    `Team Name: *${data.teamName}*\n` +
    `Team Pass ID: *${data.teamCode}*\n` +
    `Registered Arenas: *${tracksText}*\n` +
    `Dates: 11–12 December 2026\n` +
    `Venue: Open Auditorium, SVCE Tirupati\n\n` +
    `👉 Check out the challenge & register your team here:\n${eventUrl}`;
  const fileName = `ROBOX_Pass_${data.teamCode}.png`;

  try {
    let imageBlob = pregeneratedBlob || null;
    let imageFile = pregeneratedFile || null;

    if (!imageBlob || !imageFile) {
      imageBlob = await generateRoboxPassBlob(data);
      if (!imageBlob) throw new Error("Could not generate pass image.");
      imageFile = new File([imageBlob], fileName, { type: "image/png" });
    }

    const canShareFiles =
      typeof navigator !== "undefined" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [imageFile] });

    if (canShareFiles && typeof navigator.share === "function") {
      try {
        await navigator.share({
          files: [imageFile],
          title: `ROBOX 2026 Pass - ${data.teamName}`,
          text: caption,
        });
        return { toastMessage: "" };
      } catch (shareErr: any) {
        if (shareErr.name === "AbortError") {
          return { toastMessage: "" };
        }
        console.warn("navigator.share fallback:", shareErr);
      }
    }

    try {
      const downloadUrl = URL.createObjectURL(imageBlob);
      const downloadLink = document.createElement("a");
      downloadLink.href = downloadUrl;
      downloadLink.download = fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
    } catch {
      // ignore download fallback failure
    }

    let copiedToClipboard = false;
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof ClipboardItem !== "undefined"
    ) {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": imageBlob }),
        ]);
        copiedToClipboard = true;
      } catch {
        // ignore clipboard permission error
      }
    }

    const waUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
    const waWindow = window.open(waUrl, "_blank");
    if (!waWindow) {
      window.location.href = waUrl;
    }

    return {
      toastMessage: copiedToClipboard
        ? "📋 Pass image copied to clipboard & downloaded! In WhatsApp, simply press Ctrl+V / Paste (or drag the downloaded pass)."
        : "📥 Pass downloaded! In WhatsApp, attach the downloaded pass image to share it with your team.",
    };
  } catch {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
    window.open(waUrl, "_blank");
    return {
      toastMessage:
        "💬 WhatsApp opened! Use 'Download Pass PNG' to save and share your pass.",
    };
  }
}
