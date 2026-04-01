const https = require("https");
const fs = require("fs");
const path = require("path");

const modelsDir = path.join(process.cwd(), "public", "models");

// Ensure models directory exists
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
}

const models = [
  {
    name: "tiny_face_detector_model-weights_manifest.json",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/tiny_face_detector_model-weights_manifest.json",
  },
  {
    name: "tiny_face_detector_model-shard1",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/tiny_face_detector_model-shard1",
  },
  {
    name: "face_landmark_68_model-weights_manifest.json",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_landmark_68_model-weights_manifest.json",
  },
  {
    name: "face_landmark_68_model-shard1",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_landmark_68_model-shard1",
  },
  {
    name: "face_recognition_model-weights_manifest.json",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_recognition_model-weights_manifest.json",
  },
  {
    name: "face_recognition_model-shard1",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_recognition_model-shard1",
  },
  {
    name: "face_recognition_model-shard2",
    url: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_recognition_model-shard2",
  },
];

function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https
      .get(url, (response) => {
        if (response.statusCode === 200) {
          response.pipe(file);
          file.on("finish", () => {
            file.close();
            resolve();
          });
        } else if (response.statusCode === 301 || response.statusCode === 302) {
          // Handle redirect
          file.close();
          fs.unlinkSync(filepath);
          downloadFile(response.headers.location, filepath)
            .then(resolve)
            .catch(reject);
        } else {
          file.close();
          fs.unlinkSync(filepath);
          reject(new Error(`Failed to download: ${response.statusCode}`));
        }
      })
      .on("error", (err) => {
        file.close();
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
        reject(err);
      });
  });
}

async function downloadModels() {
  console.log("Đang tải các file model face-api.js...\n");

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const filepath = path.join(modelsDir, model.name);

    // Skip if file already exists
    if (fs.existsSync(filepath)) {
      console.log(`[${i + 1}/${models.length}] Đã tồn tại: ${model.name}`);
      continue;
    }

    try {
      console.log(`[${i + 1}/${models.length}] Đang tải: ${model.name}...`);
      await downloadFile(model.url, filepath);
      console.log(`[${i + 1}/${models.length}] ✓ Đã tải: ${model.name}`);
    } catch (error) {
      console.error(`[${i + 1}/${models.length}] ✗ Lỗi khi tải ${model.name}:`, error.message);
    }
  }

  console.log("\nHoàn tất!");
  console.log(`Các file model đã được lưu tại: ${modelsDir}`);
}

downloadModels().catch(console.error);


