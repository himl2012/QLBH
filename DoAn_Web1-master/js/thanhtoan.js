var currentUser;
var phuongThucThanhToan = "cod";
var soTienGiam = 0;
var tongTienGoc = 0;

// Danh sách voucher mẫu
var danhSachVoucher = [
  { ma: "GIAM10", loai: "phan_tram", giatri: 10, mota: "Giảm 10%" },
  { ma: "GIAM50K", loai: "so_tien", giatri: 50000, mota: "Giảm 50.000₫" },
  { ma: "SALE20", loai: "phan_tram", giatri: 20, mota: "Giảm 20%" },
];

window.onload = function () {
  khoiTao();
  autocomplete(document.getElementById("search-box"), list_products);
  var tags = ["Samsung", "iPhone", "Huawei", "Oppo", "Mobi"];
  for (var t of tags) addTags(t, "index.html?search=" + t);

  currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Bạn chưa đăng nhập!");
    window.location.href = "giohang.html";
    return;
  }
  if (!currentUser.products || currentUser.products.length === 0) {
    alert("Giỏ hàng trống!");
    window.location.href = "giohang.html";
    return;
  }

  // Điền sẵn thông tin user vào form
  document.getElementById("tt_hoten").value =
    (currentUser.ho || "") + " " + (currentUser.ten || "");
  document.getElementById("tt_sdt").value = currentUser.dienthoai || "";
  document.getElementById("tt_diachi").value = currentUser.diachi || "";

  renderDanhSachSanPham();
};

function renderDanhSachSanPham() {
  var div = document.getElementById("tt_danhsachsp");
  var s = "";
  tongTienGoc = 0;

  for (var i = 0; i < currentUser.products.length; i++) {
    var masp = currentUser.products[i].ma;
    var soluong = currentUser.products[i].soluong;
    var p = timKiemTheoMa(list_products, masp);
    var donGia = stringToNum(
      p.promo.name == "giareonline" ? p.promo.value : p.price,
    );
    var thanhTien = donGia * soluong;
    tongTienGoc += thanhTien;

    s += `<div class="sp-item">
            <img src="${p.img}" alt="${p.name}">
            <div class="sp-item-info">
                <p>${p.name}</p>
                <small>Số lượng: ${soluong}</small>
            </div>
            <div class="sp-item-gia">${numToString(thanhTien)} ₫</div>
        </div>`;
  }

  div.innerHTML = s;
  capNhatTongTien();
}
function capNhatTongTien() {
  var tongSauGiam = tongTienGoc - soTienGiam;
  if (tongSauGiam < 0) tongSauGiam = 0;

  document.getElementById("tt_tamtinh").innerHTML =
    numToString(tongTienGoc) + " ₫";
  document.getElementById("tt_giamgia").innerHTML =
    "- " + numToString(soTienGiam) + " ₫";
  document.getElementById("tt_tongcong").innerHTML =
    numToString(tongSauGiam) + " ₫";

  // Tự cập nhật QR khi dùng voucher
  if (phuongThucThanhToan === "qr") taoQRThanhToan();
}
// Thông tin tài khoản MB Bank
var MB_BANK = "970422";
var MB_ACCOUNT = "7778919102006";
var MB_NAME = "VU DUY NHAT";

function chonPhuongThuc(el, loai) {
  var all = document.querySelectorAll(".payment-method");
  all.forEach(function (e) {
    e.classList.remove("selected");
  });
  el.classList.add("selected");
  phuongThucThanhToan = loai;

  // Ẩn hết info
  document.getElementById("infoChuyenKhoan").style.display = "none";
  document.getElementById("infoQR").style.display = "none";

  if (loai === "chuyenkhoan")
    document.getElementById("infoChuyenKhoan").style.display = "block";
  if (loai === "qr") {
    document.getElementById("infoQR").style.display = "block";
    taoQRThanhToan();
  }
}

function taoQRThanhToan() {
  var tongSauGiam = tongTienGoc - soTienGiam;
  if (tongSauGiam < 0) tongSauGiam = 0;

  var noiDung = encodeURIComponent("Thanh toan don hang SmartPhone Store");
  var qrUrl =
    "https://img.vietqr.io/image/" +
    MB_BANK +
    "-" +
    MB_ACCOUNT +
    "-compact2.png?amount=" +
    tongSauGiam +
    "&addInfo=" +
    noiDung +
    "&accountName=" +
    encodeURIComponent(MB_NAME);

  document.getElementById("qrImage").src = qrUrl;
  document.getElementById("qrSoTien").innerHTML =
    "Số tiền: " + numToString(tongSauGiam) + " ₫";
}
function apDungVoucher() {
  var ma = document.getElementById("tt_voucher").value.trim().toUpperCase();
  var msg = document.getElementById("tt_voucher_msg");
  var voucher = danhSachVoucher.find(function (v) {
    return v.ma === ma;
  });

  if (!voucher) {
    msg.style.color = "red";
    msg.innerHTML = "❌ Mã giảm giá không hợp lệ!";
    soTienGiam = 0;
  } else {
    if (voucher.loai === "phan_tram") {
      soTienGiam = Math.round((tongTienGoc * voucher.giatri) / 100);
    } else {
      soTienGiam = voucher.giatri;
    }
    msg.style.color = "green";
    msg.innerHTML = "✅ Áp dụng thành công: " + voucher.mota;
  }
  capNhatTongTien();
}

function xacNhanDatHang() {
  var hoten = document.getElementById("tt_hoten").value.trim();
  var sdt = document.getElementById("tt_sdt").value.trim();
  var diachi = document.getElementById("tt_diachi").value.trim();
  var ghichu = document.getElementById("tt_ghichu").value.trim();

  if (!hoten) {
    alert("Vui lòng nhập họ và tên!");
    return;
  }
  if (!sdt) {
    alert("Vui lòng nhập số điện thoại!");
    return;
  }
  if (!diachi) {
    alert("Vui lòng nhập địa chỉ giao hàng!");
    return;
  }

  if (!window.confirm("Xác nhận đặt hàng?")) return;

  // Lưu đơn hàng
  currentUser.donhang.push({
    sp: currentUser.products,
    ngaymua: new Date(),
    tinhTrang: "Đang chờ xử lý",
    thongTinGiao: {
      hoten: hoten,
      sdt: sdt,
      diachi: diachi,
      ghichu: ghichu,
    },
    phuongThucThanhToan: phuongThucThanhToan,
    tongTien: tongTienGoc - soTienGiam,
    giamGia: soTienGiam,
  });

  // Xóa giỏ hàng
  currentUser.products = [];
  setCurrentUser(currentUser);
  updateListUser(currentUser);

  // Chuyển trang thành công
  window.location.href = "dathangthanhcong.html";
}
