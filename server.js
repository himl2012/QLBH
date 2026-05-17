const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const crypto = require("crypto");

// 🔥 CÁC THƯ VIỆN BẮT BUỘC ĐỂ LÀM BACKEND DATABASE & MAIL
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");

// Nạp cấu hình từ file .env
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

// Lấy bộ kết nối database từ file db.js của bạn
const { getPool } = require("./db");

// Khởi tạo Express app để điều hướng API dữ liệu
const apiApp = express();
apiApp.use(cors());
apiApp.use(express.json());

// Cấu hình hệ thống tự động gửi mail kích hoạt tài khoản
const bo_gui_mail = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ========================================================
// 🔐 ĐOẠN CÁC API XỬ LÝ DATABASE CHO DỰ ÁN
// ========================================================

// 1. API ĐẶC BIỆT: Kiểm tra kết nối trực tiếp với HeidiSQL (MySQL)
apiApp.get("/api/db/ping", async (req, res) => {
  try {
    const pool = getPool();
    await pool.query("SELECT 1"); // Chạy lệnh test siêu nhẹ
    res.json({
      ok: true,
      message: "Kết nối đến Database HeidiSQL thành công 100%!",
      database: process.env.DB_NAME,
    });
  } catch (error) {
    console.error("Lỗi kết nối DB:", error.message);
    res.status(500).json({
      ok: false,
      message: "Thất bại! Backend không thể kết nối đến Database.",
      error: error.message,
    });
  }
});

// 2. API Lấy sản phẩm và Banner cho trang chủ từ HeidiSQL
apiApp.get("/api/trang-chu", async (req, res) => {
  try {
    const pool = getPool();
    const [sanPham] = await pool.query(
      "SELECT * FROM sanpham WHERE trangthai = 1",
    );
    const [banner] = await pool.query(
      "SELECT * FROM banner WHERE trangthai = 1 ORDER BY thu_tu ASC",
    );
    res.json({ sanPham, banner });
  } catch (error) {
    res.status(500).json({
      message: "Lỗi kết nối cơ sở dữ liệu khi lấy dữ liệu trang chủ!",
      error: error.message,
    });
  }
});

// 3. API Đăng ký tài khoản (Gửi mail xác minh chứa link tạo mật khẩu)
apiApp.post("/api/auth/dang-ky", async (req, res) => {
  const { username, email, tennd, dienthoai, diachi, ngaysinh, gioitinh } =
    req.body;
  try {
    const pool = getPool();
    const [userCu] = await pool.query(
      "SELECT * FROM nguoidung WHERE username = ? OR email = ?",
      [username, email],
    );
    if (userCu.length > 0) {
      return res
        .status(400)
        .json({ message: "Tên đăng nhập hoặc Email này đã tồn tại!" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const hanToken = new Date(Date.now() + 15 * 60 * 1000); // Token hết hạn sau 15 phút

    await pool.query(
      `INSERT INTO nguoidung (username, email, tennd, dienthoai, diachi, ngaysinh, gioitinh, ma_xac_minh, han_ma_xac_minh, phanquyen, da_xac_minh) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0)`,
      [
        username,
        email,
        tennd,
        dienthoai,
        diachi,
        ngaysinh || null,
        gioitinh || null,
        token,
        hanToken,
      ],
    );

    // Đường dẫn trỏ về giao diện thiết lập mật khẩu của bạn
    const linkKichHoat = `http://localhost:${process.env.PORT || 8000}/thietlapmatkhau.html?token=${token}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Kích hoạt tài khoản - Web Bán Điện Thoại",
      html: `
        <h3>Xin chào ${tennd},</h3>
        <p>Vui lòng nhấn vào nút bên dưới để tạo mật khẩu và kích hoạt tài khoản của bạn:</p>
        <a href="${linkKichHoat}" style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Tạo Mật Khẩu & Kích Hoạt</a>
      `,
    };

    await bo_gui_mail.sendMail(mailOptions);
    res.json({
      message:
        "Đăng ký thành công! Vui lòng kiểm tra Email để cài đặt mật khẩu.",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Lỗi hệ thống Backend không thể đăng ký." });
  }
});

// 4. API Thiết lập mật khẩu mới (Mã hóa Bcrypt bảo mật)
apiApp.post("/api/auth/thiet-lap-mat-khau", async (req, res) => {
  const { token, mat_khau_moi } = req.body;
  try {
    const pool = getPool();
    const [users] = await pool.query(
      "SELECT * FROM nguoidung WHERE ma_xac_minh = ? AND han_ma_xac_minh > NOW()",
      [token],
    );
    if (users.length === 0) {
      return res
        .status(400)
        .json({ message: "Mã xác nhận sai hoặc đường dẫn đã hết hiệu lực!" });
    }

    const user = users[0];
    const salt = await bcrypt.genSalt(10);
    const passwordMaHoa = await bcrypt.hash(mat_khau_moi, salt);

    await pool.query(
      "UPDATE nguoidung SET password = ?, da_xac_minh = 1, ma_xac_minh = NULL, han_ma_xac_minh = NULL WHERE idnd = ?",
      [passwordMaHoa, user.idnd],
    );
    res.json({
      message: "Đặt mật khẩu thành công! Bạn có thể tiến hành đăng nhập.",
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi hệ thống khi thiết lập mật khẩu." });
  }
});

// ========================================================
// 🌐 BỘ KHUNG ĐỌC FILE HTML/CSS/JS GỐC CỦA BẠN (ĐÃ TỐI ƯU)
// ========================================================
const siteDir = path.join(__dirname, "DoAn_Web1-master");
const args = process.argv.slice(2);
const shouldOpenBrowser = args.includes("--open");

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

function send(res, statusCode, headers, body) {
  res.writeHead(statusCode, headers);
  res.end(body);
}

function getPortFromArgs() {
  const portArgIndex = args.indexOf("--port");
  if (portArgIndex === -1) return null;
  const rawPort = Number(args[portArgIndex + 1]);
  if (!Number.isInteger(rawPort) || rawPort <= 0) {
    console.error("Invalid value for --port.");
    process.exit(1);
  }
  return rawPort;
}

function getFilePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const normalized = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, "");
  const relativePath =
    normalized === path.sep ? "" : normalized.replace(/^[/\\]/, "");
  let filePath = path.join(siteDir, relativePath);

  if (!filePath.startsWith(siteDir)) return null;
  if (!path.extname(filePath)) filePath = path.join(filePath, "index.html");
  return filePath;
}

function tryOpenBrowser(targetUrl) {
  let command, browserArgs;
  if (process.platform === "win32") {
    command = "cmd";
    browserArgs = ["/c", "start", "", targetUrl];
  } else if (process.platform === "darwin") {
    command = "open";
    browserArgs = [targetUrl];
  } else {
    command = "xdg-open";
    browserArgs = [targetUrl];
  }
  const child = spawn(command, browserArgs, {
    detached: true,
    stdio: "ignore",
  });
  child.unref();
}

// Hàm gộp máy chủ: Ưu tiên xử lý API dữ liệu trước, đọc file giao diện sau
function createServer() {
  return http.createServer((req, res) => {
    // ⭐ ĐOẠN LỌC API QUAN TRỌNG: Nếu đường dẫn chứa /api, đẩy thẳng qua Express xử lý database
    if (req.url.startsWith("/api")) {
      return apiApp(req, res);
    }

    // Nếu không phải API, tiến hành đọc các file giao diện HTML/CSS/JS như bình thường
    const requestPath = req.url === "/" ? "/index.html" : req.url;
    const filePath = getFilePath(requestPath);

    if (!filePath) {
      send(
        res,
        403,
        { "Content-Type": "text/plain; charset=utf-8" },
        "403 Forbidden",
      );
      return;
    }

    fs.stat(filePath, (statErr, stats) => {
      if (statErr || !stats.isFile()) {
        send(
          res,
          404,
          { "Content-Type": "text/plain; charset=utf-8" },
          "404 Not Found",
        );
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = mimeTypes[ext] || "application/octet-stream";
      const stream = fs.createReadStream(filePath);

      res.writeHead(200, { "Content-Type": contentType });
      stream.pipe(res);
      stream.on("error", () => {
        if (!res.headersSent) {
          send(
            res,
            500,
            { "Content-Type": "text/plain; charset=utf-8" },
            "500 Internal Server Error",
          );
        } else {
          res.destroy();
        }
      });
    });
  });
}

function startServer(port) {
  const server = createServer();
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      startServer(port + 1);
      return;
    }
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });

  server.listen(port, () => {
    const url = `http://localhost:${port}`;
    console.log(`[Server Tổng] Đang chạy thành công!`);
    console.log(`Giao diện & API dùng chung URL: ${url}`);
    console.log(`Nhấn Ctrl+C để dừng hệ thống.`);
    if (shouldOpenBrowser) tryOpenBrowser(url);
  });
}

if (!fs.existsSync(siteDir)) {
  console.error(`Site directory not found: ${siteDir}`);
  process.exit(1);
}

const defaultPort = getPortFromArgs() || Number(process.env.PORT) || 8000;
startServer(defaultPort);
