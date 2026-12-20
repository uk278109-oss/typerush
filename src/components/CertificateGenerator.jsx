
import React, { useRef, useState, useEffect } from "react";

export default function CertificateGenerator({
  skillName = "Typing & Digital Skills",
  level = 1,
  xp = 0,
  wpm = 0,
  accuracy = 0,
  onClose
}) {
  const canvasRef = useRef(null);
  const [name, setName] = useState("");
  const [certificateId] = useState(
    () => "TR-" + Date.now().toString(36).toUpperCase()
  );

  const eligible = Number(wpm) >= 40 && Number(accuracy) >= 95;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const W = 1200;
    const H = 850;

    ctx.fillStyle = "#080f1e";
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(600, 400, 50, 600, 400, 700);
    glow.addColorStop(0, "#12344a");
    glow.addColorStop(1, "#080f1e");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#00eaff";
    ctx.lineWidth = 8;
    ctx.strokeRect(25, 25, W - 50, H - 50);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(43, 43, W - 86, H - 86);

    ctx.textAlign = "center";

    ctx.fillStyle = "#00eaff";
    ctx.font = "bold 48px Arial";
    ctx.fillText("TYPERUSH", 600, 125);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 32px Arial";
    ctx.fillText("CERTIFICATE OF ACHIEVEMENT", 600, 205);

    ctx.fillStyle = "#a9c5d9";
    ctx.font = "24px Arial";
    ctx.fillText("THIS CERTIFICATE IS PROUDLY PRESENTED TO", 600, 290);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 58px Georgia";
    ctx.fillText(name.trim() || "YOUR NAME", 600, 390);

    ctx.strokeStyle = "#00eaff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(250, 420);
    ctx.lineTo(950, 420);
    ctx.stroke();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "25px Arial";
    ctx.fillText(
      eligible
        ? `For achieving ${skillName} — Level ${level}`
        : `For completing ${skillName} — Level ${level}`,
      600,
      495
    );

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 26px Arial";
    ctx.fillText(
      `WPM: ${wpm}     ACCURACY: ${accuracy}%     XP: ${xp}`,
      600,
      565
    );

    ctx.fillStyle = eligible ? "#6ee7b7" : "#fbbf24";
    ctx.font = "bold 20px Arial";
    ctx.fillText(
      eligible ? "TYPING PERFORMANCE TARGET ACHIEVED" : "LEARNING MILESTONE",
      600,
      625
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px Arial";
    ctx.fillText(`Certificate ID: ${certificateId}`, 600, 715);
    ctx.fillText(
      `Issued: ${new Date().toLocaleDateString()}`,
      600,
      750
    );
  }, [name, skillName, level, xp, wpm, accuracy, certificateId, eligible]);

  const download = () => {
    if (!name.trim()) {
      alert("Please enter your name first.");
      return;
    }

    const link = document.createElement("a");
    link.download = `TypeRush-Certificate-${certificateId}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const printCertificate = () => {
    if (!name.trim()) {
      alert("Please enter your name first.");
      return;
    }

    const image = canvasRef.current.toDataURL("image/png");
    const win = window.open("", "_blank");
    if (!win) {
      alert("Please allow pop-ups to print your certificate.");
      return;
    }

    win.document.write(
      `<html><head><title>TypeRush Certificate</title></head>
      <body style="margin:0;text-align:center">
      <img src="${image}" style="width:100%;max-width:1100px">
      <script>window.onload=()=>window.print();<\/script>
      </body></html>`
    );
    win.document.close();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.panel}>
        <button style={styles.close} onClick={onClose}>×</button>

        <h2 style={{ color: "#00eaff" }}>Certificate Generator</h2>
        <p style={{ color: "#a9c5d9" }}>
          Create your TypeRush achievement certificate.
        </p>

        <input
          style={styles.input}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Enter your full name"
          maxLength={55}
        />

        <div style={styles.preview}>
          <canvas
            ref={canvasRef}
            width={1200}
            height={850}
            style={{ width: "100%", height: "auto" }}
          />
        </div>

        <p style={{ color: eligible ? "#6ee7b7" : "#fbbf24" }}>
          {eligible
            ? "Performance target achieved: 40+ WPM and 95%+ accuracy."
            : "Typing performance target: 40+ WPM and 95%+ accuracy."}
        </p>

        <div style={styles.actions}>
          <button style={styles.primary} onClick={download}>
            Download PNG
          </button>
          <button style={styles.secondary} onClick={printCertificate}>
            Print
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 9999,
    background: "rgba(0,0,0,.9)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 12
  },
  panel: {
    position: "relative",
    width: "100%",
    maxWidth: 850,
    maxHeight: "95vh",
    overflowY: "auto",
    background: "#101c30",
    border: "1px solid #00eaff",
    borderRadius: 18,
    padding: 20,
    textAlign: "center",
    boxSizing: "border-box"
  },
  close: {
    position: "absolute",
    right: 12,
    top: 8,
    background: "transparent",
    border: 0,
    color: "white",
    fontSize: 30,
    cursor: "pointer"
  },
  input: {
    width: "min(100%, 380px)",
    padding: 13,
    margin: "10px 0 18px",
    background: "#07111f",
    border: "1px solid #00eaff",
    borderRadius: 9,
    color: "white",
    boxSizing: "border-box"
  },
  preview: {
    width: "100%",
    overflow: "hidden",
    borderRadius: 10
  },
  actions: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 15
  },
  primary: {
    padding: "12px 22px",
    background: "#00eaff",
    color: "#00131a",
    border: 0,
    borderRadius: 9,
    fontWeight: "bold",
    cursor: "pointer"
  },
  secondary: {
    padding: "12px 22px",
    background: "#24364c",
    color: "white",
    border: "1px solid #476078",
    borderRadius: 9,
    cursor: "pointer"
  }
};
