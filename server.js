const express = require("express")
const mqtt = require("mqtt")
const sql = require("mssql")

const app = express()
app.use(express.static("public"))

// ================= SQL CONFIG =================
const dbConfig = {
  user: "haicau286",
  password: "Dang2806@",
  server: "DESKTOP-EM4IGMJ\\SQLEXPRESS",
  database: "IoT_DB",
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
}

// ================= CONNECT SQL =================
sql.connect(dbConfig)
  .then(() => console.log("✅ SQL connected"))
  .catch(err => console.log("❌ SQL lỗi:", err.message))

// ================= MQTT (SỬA 1: IP BROKER) =================
const client = mqtt.connect("mqtt://broker.hivemq.com:1883")
// ⚠️ đổi IP này thành IP máy chạy Mosquitto

client.on("connect", () => {
  console.log("✅ MQTT connected")

  client.subscribe("iot/dang/sensor", (err) => {
    if (err) {
      console.log("❌ Subscribe lỗi:", err.message)
    } else {
      console.log("📡 Subscribed: iot/dang/sensor")
    }
  })
})

// ================= NHẬN MQTT =================
client.on("message", async (topic, message) => {
  try {
    const raw = message.toString()
    console.log("📩 RAW:", raw)

    const data = JSON.parse(raw)
    console.log("📊 PARSED:", data)

    // ===== INSERT SQL =====
    const request = new sql.Request()

    request.input("temperature", sql.Float, data.temperature)
    request.input("humidity", sql.Float, data.humidity)

    await request.query(`
      INSERT INTO SensorData (temperature, humidity)
      VALUES (@temperature, @humidity)
    `)

    console.log("💾 Đã lưu SQL OK")

    // ===== CẢNH BÁO CHÁY =====
    if (data.temperature > 40) {
      console.log("🔥 CẢNH BÁO CHÁY RỪNG!")
    }

  } catch (err) {
    console.log("❌ ERROR:", err.message)
  }
})

// ================= API =================
app.get("/data", async (req, res) => {
  try {
    const result = await sql.query(`
      SELECT TOP 10 *
      FROM SensorData
      ORDER BY id DESC
    `)

    res.json(result.recordset)

  } catch (err) {
    console.log("❌ API error:", err.message)
    res.status(500).send("Lỗi lấy dữ liệu")
  }
})

// ================= START SERVER =================
app.listen(3000, () => {
  console.log("🚀 Server chạy: http://localhost:3000")
})