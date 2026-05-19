var TONGTIEN = 0;

window.onload = function () {
  // get data từ localstorage
  list_products = getListProducts() || list_products;
  adminInfo = getListAdmin() || adminInfo;

  addEventChangeTab();

  if (window.localStorage.getItem("admin")) {
    addTableProducts();
    capNhatFilterHang(); // gọi sau addTableProducts()
    addTableKhachHang();
    addThongKe();

    openTab("Trang Chủ");
  } else {
    document.body.innerHTML = `<h1 style="color:red; with:100%; text-align:center; margin: 50px;"> Truy cập bị từ chối.. </h1>`;
  }
};

function logOutAdmin() {
  window.localStorage.removeItem("admin");
}

function getListRandomColor(length) {
  let result = [];
  for (let i = length; i--; ) {
    result.push(getRandomColor());
  }
  return result;
}

function addChart(id, chartOption) {
  var ctx = document.getElementById(id).getContext("2d");
  var chart = new Chart(ctx, chartOption);
}

function createChartConfig(
  title = "Title",
  charType = "bar",
  labels = ["nothing"],
  data = [2],
  colors = ["red"],
) {
  return {
    type: charType,
    data: {
      labels: labels,
      datasets: [
        {
          label: title,
          data: data,
          backgroundColor: colors,
          borderColor: colors,
          // borderWidth: 2
        },
      ],
    },
    options: {
      title: {
        fontColor: "#fff",
        fontSize: 25,
        display: true,
        text: title,
      },
      scales: {
        yAxes: [
          {
            ticks: {
              beginAtZero: true,
            },
          },
        ],
      },
    },
  };
}

function addThongKe() {
  var danhSachDonHang = getListDonHang(true);

  var thongKeHang = {}; // Thống kê hãng

  danhSachDonHang.forEach((donHang) => {
    // Nếu đơn hàng bị huỷ thì không tính vào số lượng bán ra
    if (donHang.tinhTrang === "Đã hủy") return;

    // Lặp qua từng sản phẩm trong đơn hàng
    donHang.sp.forEach((sanPhamTrongDonHang) => {
      let tenHang = sanPhamTrongDonHang.sanPham.company;
      let soLuong = sanPhamTrongDonHang.soLuong;
      let donGia = stringToNum(sanPhamTrongDonHang.sanPham.price);
      let thanhTien = soLuong * donGia;

      if (!thongKeHang[tenHang]) {
        thongKeHang[tenHang] = {
          soLuongBanRa: 0,
          doanhThu: 0,
        };
      }

      thongKeHang[tenHang].soLuongBanRa += soLuong;
      thongKeHang[tenHang].doanhThu += thanhTien;
    });
  });

  // Lấy mảng màu ngẫu nhiên để vẽ đồ thị
  let colors = getListRandomColor(Object.keys(thongKeHang).length);

  // Thêm thống kê
  addChart(
    "myChart1",
    createChartConfig(
      "Số lượng bán ra",
      "bar",
      Object.keys(thongKeHang),
      Object.values(thongKeHang).map((_) => _.soLuongBanRa),
      colors,
    ),
  );

  addChart(
    "myChart2",
    createChartConfig(
      "Doanh thu",
      "doughnut",
      Object.keys(thongKeHang),
      Object.values(thongKeHang).map((_) => _.doanhThu),
      colors,
    ),
  );

  // var doughnutChart = copyObject(dataChart);
  //     doughnutChart.type = 'doughnut';
  // addChart('myChart2', doughnutChart);

  // var pieChart = copyObject(dataChart);
  //     pieChart.type = 'pie';
  // addChart('myChart3', pieChart);

  // var lineChart = copyObject(dataChart);
  //     lineChart.type = 'line';
  // addChart('myChart4', lineChart);
}

// ======================= Các Tab =========================
function addEventChangeTab() {
  var sidebar = document.getElementsByClassName("sidebar")[0];
  var list_a = sidebar.getElementsByTagName("a");
  for (var a of list_a) {
    if (!a.onclick) {
      a.addEventListener("click", function () {
        turnOff_Active();
        this.classList.add("active");
        // Thay thế đoạn var tab cũ bằng dòng này:
        var tab = this.innerText.trim();
        openTab(tab);
      });
    }
  }
}

function turnOff_Active() {
  var sidebar = document.getElementsByClassName("sidebar")[0];
  var list_a = sidebar.getElementsByTagName("a");
  for (var a of list_a) {
    a.classList.remove("active");
  }
}

function openTab(nameTab) {
  // ẩn hết
  var main = document.getElementsByClassName("main")[0].children;
  for (var e of main) {
    e.style.display = "none";
  }

  // mở tab
  switch (nameTab) {
    case "Trang Chủ":
      document.getElementsByClassName("home")[0].style.display = "block";
      break;
    case "Sản phẩm":
      document.getElementsByClassName("sanpham")[0].style.display = "block";
      break;
    case "Đơn hàng":
      document.getElementsByClassName("donhang")[0].style.display = "block";
      break;
    case "Khách hàng":
      document.getElementsByClassName("khachhang")[0].style.display = "block";
      break;
    case "Banner":
      document.getElementsByClassName("banner")[0].style.display = "block";
      addTableBanners(); // QUAN TRỌNG: Gọi hàm này để vẽ bảng ra
      break;
    case "Hãng & Specs": // Thêm case này
      document.getElementsByClassName("hangspecs")[0].style.display = "block";
      // render lại đúng 1 hàm (hàm hiện tại của bạn đang dùng localStorage key khác)
      if (typeof addTableHangSpecs === "function") addTableHangSpecs();
      else if (typeof hienThiDanhSachHangSpecs === "function")
        hienThiDanhSachHangSpecs();
      break;
  }
}

// ========================== Sản Phẩm ========================
// Vẽ bảng danh sách sản phẩm
function addTableProducts() {
  var tc = document
    .getElementsByClassName("sanpham")[0]
    .getElementsByClassName("table-content")[0];
  var s = `<table class="table-outline hideImg">`;

  for (var i = 0; i < list_products.length; i++) {
    var p = list_products[i];
    s +=
      `<tr>
            <td style="width: 5%">` +
      (i + 1) +
      `</td>
            <td style="width: 10%">` +
      p.masp +
      `</td>
            <td style="width: 40%">
                <a title="Xem chi tiết" target="_blank" href="chitietsanpham.html?` +
      p.name.split(" ").join("-") +
      `">` +
      p.name +
      `</a>
                <img src="` +
      p.img +
      `"></img>
            </td>
            <td style="width: 15%">` +
      p.price +
      `</td>
            <td style="width: 15%">` +
      promoToStringValue(p.promo) +
      `</td>
            <td style="width: 15%">
                <div class="tooltip">
                    <i class="fa fa-wrench" onclick="addKhungSuaSanPham('` +
      p.masp +
      `')"></i>
                    <span class="tooltiptext">Sửa</span>
                </div>
                <div class="tooltip">
                    <i class="fa fa-trash" onclick="xoaSanPham('` +
      p.masp +
      `', '` +
      p.name +
      `')"></i>
                    <span class="tooltiptext">Xóa</span>
                </div>
            </td>
        </tr>`;
  }

  s += `</table>`;

  tc.innerHTML = s;
}

// Tìm kiếm
function timKiemSanPham(inp) {
  var kieuTim = document.getElementsByName("kieuTimSanPham")[0].value;
  var text = inp.value;

  // Lọc
  var vitriKieuTim = { ma: 1, ten: 2 }; // mảng lưu vị trí cột

  var listTr_table = document
    .getElementsByClassName("sanpham")[0]
    .getElementsByClassName("table-content")[0]
    .getElementsByTagName("tr");
  for (var tr of listTr_table) {
    var td = tr
      .getElementsByTagName("td")
      [vitriKieuTim[kieuTim]].innerHTML.toLowerCase();

    if (td.indexOf(text.toLowerCase()) < 0) {
      tr.style.display = "none";
    } else {
      tr.style.display = "";
    }
  }
}

// Thêm
let previewSrc; // biến toàn cục lưu file ảnh đang thêm
function layThongTinSanPhamTuTable(id) {
  var khung = document.getElementById(id);
  var tr = khung.getElementsByTagName("tr");

  var masp = tr[1]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var name = tr[2]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var company = tr[3]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("select")[0].value;
  var img = tr[4]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("img")[0].src;
  var price = tr[5]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var star = tr[6]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var rateCount = tr[7]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var promoName = tr[8]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("select")[0].value;
  var promoValue = tr[9]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;

  var screen = tr[11]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var os = tr[12]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var camara = tr[13]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var camaraFront = tr[14]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var cpu = tr[15]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var ram = tr[16]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var rom = tr[17]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var microUSB = tr[18]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;
  var battery = tr[19]
    .getElementsByTagName("td")[1]
    .getElementsByTagName("input")[0].value;

  if (isNaN(price)) {
    alert("Giá phải là số nguyên");
    return false;
  }

  if (isNaN(star)) {
    alert("Số sao phải là số nguyên");
    return false;
  }

  if (isNaN(rateCount)) {
    alert("Số đánh giá phải là số nguyên");
    return false;
  }

  try {
    return {
      name: name,
      company: company,
      img: previewSrc,
      price: numToString(Number.parseInt(price, 10)),
      star: Number.parseInt(star, 10),
      rateCount: Number.parseInt(rateCount, 10),
      promo: {
        name: promoName,
        value: promoValue,
      },
      detail: {
        screen: screen,
        os: os,
        camara: camara,
        camaraFront: camaraFront,
        cpu: cpu,
        ram: ram,
        rom: rom,
        microUSB: microUSB,
        battery: battery,
      },
      masp: masp,
    };
  } catch (e) {
    alert("Lỗi: " + e.toString());
    return false;
  }
}
function themSanPham() {
  var newSp = layThongTinSanPhamTuTable("khungThemSanPham");
  if (!newSp) return;

  for (var p of list_products) {
    if (p.masp == newSp.masp) {
      alert("Mã sản phẩm bị trùng !!");
      return false;
    }

    if (p.name == newSp.name) {
      alert("Tên sản phẩm bị trùng !!");
      return false;
    }
  }
  // Them san pham vao list_products
  list_products.push(newSp);

  // Lưu vào localstorage
  setListProducts(list_products);

  // Vẽ lại table
  addTableProducts();

  alert('Thêm sản phẩm "' + newSp.name + '" thành công.');
  document.getElementById("khungThemSanPham").style.transform = "scale(0)";
}
function autoMaSanPham(company) {
  // hàm tự tạo mã cho sản phẩm mới
  if (!company) company = document.getElementsByName("chonCompany")[0].value;
  var index = 0;
  for (var i = 0; i < list_products.length; i++) {
    if (list_products[i].company == company) {
      index++;
    }
  }
  document.getElementById("maspThem").value = company.substring(0, 3) + index;
}

// Xóa
function xoaSanPham(masp, tensp) {
  if (window.confirm("Bạn có chắc muốn xóa " + tensp)) {
    // Xóa
    for (var i = 0; i < list_products.length; i++) {
      if (list_products[i].masp == masp) {
        list_products.splice(i, 1);
      }
    }

    // Lưu vào localstorage
    setListProducts(list_products);

    // Vẽ lại table
    addTableProducts();
  }
}

// Sửa
function suaSanPham(masp) {
  var sp = layThongTinSanPhamTuTable("khungSuaSanPham");
  if (!sp) return;

  for (var p of list_products) {
    if (p.masp == masp && p.masp != sp.masp) {
      alert("Mã sản phẩm bị trùng !!");
      return false;
    }

    if (p.name == sp.name && p.masp != sp.masp) {
      alert("Tên sản phẩm bị trùng !!");
      return false;
    }
  }
  // Sửa
  for (var i = 0; i < list_products.length; i++) {
    if (list_products[i].masp == masp) {
      list_products[i] = sp;
    }
  }

  // Lưu vào localstorage
  setListProducts(list_products);

  // Vẽ lại table
  addTableProducts();

  alert("Sửa " + sp.name + " thành công");

  document.getElementById("khungSuaSanPham").style.transform = "scale(0)";
}

function addKhungSuaSanPham(masp) {
  var sp;
  for (var p of list_products) {
    if (p.masp == masp) {
      sp = p;
    }
  }

  var s =
    `<span class="close" onclick="this.parentElement.style.transform = 'scale(0)';">&times;</span>
    <table class="overlayTable table-outline table-content table-header">
        <tr>
            <th colspan="2">` +
    sp.name +
    `</th>
        </tr>
        <tr>
            <td>Mã sản phẩm:</td>
            <td><input type="text" value="` +
    sp.masp +
    `"></td>
        </tr>
        <tr>
            <td>Tên sẩn phẩm:</td>
            <td><input type="text" value="` +
    sp.name +
    `"></td>
        </tr>
        <tr>
            <td>Hãng:</td>
            <td>
                <select>`;

  var company = [
    "Apple",
    "Samsung",
    "Oppo",
    "Nokia",
    "Huawei",
    "Xiaomi",
    "Realme",
    "Vivo",
    "Philips",
    "Mobell",
    "Mobiistar",
    "Itel",
    "Coolpad",
    "HTC",
    "Motorola",
  ];
  for (var c of company) {
    if (sp.company == c)
      s += `<option value="` + c + `" selected>` + c + `</option>`;
    else s += `<option value="` + c + `">` + c + `</option>`;
  }

  s +=
    `
                </select>
            </td>
        </tr>
        <tr>
            <td>Hình:</td>
            <td>
                <img class="hinhDaiDien" id="anhDaiDienSanPhamSua" src="` +
    sp.img +
    `">
                <input type="file" accept="image/*" onchange="capNhatAnhSanPham(this.files, 'anhDaiDienSanPhamSua')">
            </td>
        </tr>
        <tr>
            <td>Giá tiền (số nguyên):</td>
            <td><input type="text" value="` +
    stringToNum(sp.price) +
    `"></td>
        </tr>
        <tr>
            <td>Số sao (số nguyên 0->5):</td>
            <td><input type="text" value="` +
    sp.star +
    `"></td>
        </tr>
        <tr>
            <td>Đánh giá (số nguyên):</td>
            <td><input type="text" value="` +
    sp.rateCount +
    `"></td>
        </tr>
        <tr>
            <td>Khuyến mãi:</td>
            <td>
                <select>
                    <option value="">Không</option>
                    <option value="tragop" ` +
    (sp.promo.name == "tragop" ? "selected" : "") +
    `>Trả góp</option>
                    <option value="giamgia" ` +
    (sp.promo.name == "giamgia" ? "selected" : "") +
    `>Giảm giá</option>
                    <option value="giareonline" ` +
    (sp.promo.name == "giareonline" ? "selected" : "") +
    `>Giá rẻ online</option>
                    <option value="moiramat" ` +
    (sp.promo.name == "moiramat" ? "selected" : "") +
    `>Mới ra mắt</option>
                </select>
            </td>
        </tr>
        <tr>
            <td>Giá trị khuyến mãi:</td>
            <td><input type="text" value="` +
    sp.promo.value +
    `"></td>
        </tr>
        <tr>
            <th colspan="2">Thông số kĩ thuật</th>
        </tr>
        <tr>
            <td>Màn hình:</td>
            <td><input type="text" value="` +
    sp.detail.screen +
    `"></td>
        </tr>
        <tr>
            <td>Hệ điều hành:</td>
            <td><input type="text" value="` +
    sp.detail.os +
    `"></td>
        </tr>
        <tr>
            <td>Camara sau:</td>
            <td><input type="text" value="` +
    sp.detail.camara +
    `"></td>
        </tr>
        <tr>
            <td>Camara trước:</td>
            <td><input type="text" value="` +
    sp.detail.camaraFront +
    `"></td>
        </tr>
        <tr>
            <td>CPU:</td>
            <td><input type="text" value="` +
    sp.detail.cpu +
    `"></td>
        </tr>
        <tr>
            <td>RAM:</td>
            <td><input type="text" value="` +
    sp.detail.ram +
    `"></td>
        </tr>
        <tr>
            <td>Bộ nhớ trong:</td>
            <td><input type="text" value="` +
    sp.detail.rom +
    `"></td>
        </tr>
        <tr>
            <td>Thẻ nhớ:</td>
            <td><input type="text" value="` +
    sp.detail.microUSB +
    `"></td>
        </tr>
        <tr>
            <td>Dung lượng Pin:</td>
            <td><input type="text" value="` +
    sp.detail.battery +
    `"></td>
        </tr>
        <tr>
            <td colspan="2"  class="table-footer"> <button onclick="suaSanPham('` +
    sp.masp +
    `')">SỬA</button> </td>
        </tr>
    </table>`;
  var khung = document.getElementById("khungSuaSanPham");
  khung.innerHTML = s;
  khung.style.transform = "scale(1)";
}

// Cập nhật ảnh sản phẩm
function capNhatAnhSanPham(files, id) {
  // var url = '';
  // if(files.length) url = window.URL.createObjectURL(files[0]);

  // document.getElementById(id).src = url;

  const reader = new FileReader();
  reader.addEventListener(
    "load",
    function () {
      // convert image file to base64 string
      previewSrc = reader.result;
      document.getElementById(id).src = previewSrc;
    },
    false,
  );

  if (files[0]) {
    reader.readAsDataURL(files[0]);
  }
}

// Sắp Xếp sản phẩm
function sortProductsTable(loai) {
  var list = document
    .getElementsByClassName("sanpham")[0]
    .getElementsByClassName("table-content")[0];
  var tr = list.getElementsByTagName("tr");

  quickSort(tr, 0, tr.length - 1, loai, getValueOfTypeInTable_SanPham); // type cho phép lựa chọn sort theo mã hoặc tên hoặc giá ...
  decrease = !decrease;
}

// Lấy giá trị của loại(cột) dữ liệu nào đó trong bảng
function getValueOfTypeInTable_SanPham(tr, loai) {
  var td = tr.getElementsByTagName("td");
  switch (loai) {
    case "stt":
      return Number(td[0].innerHTML);
    case "masp":
      return td[1].innerHTML.toLowerCase();
    case "ten":
      return td[2].innerHTML.toLowerCase();
    case "gia":
      return stringToNum(td[3].innerHTML);
    case "khuyenmai":
      return td[4].innerHTML.toLowerCase();
  }
  return false;
}

// ========================= Đơn Hàng ===========================
// Vẽ bảng
function addTableDonHang() {
  var tc = document
    .getElementsByClassName("donhang")[0]
    .getElementsByClassName("table-content")[0];
  var s = `<table class="table-outline hideImg">`;

  var listDH = getListDonHang();

  TONGTIEN = 0;
  for (var i = 0; i < listDH.length; i++) {
    var d = listDH[i];
    s +=
      `<tr>
            <td style="width: 5%">` +
      (i + 1) +
      `</td>
            <td style="width: 13%">` +
      d.ma +
      `</td>
            <td style="width: 7%">` +
      d.khach +
      `</td>
            <td style="width: 20%">` +
      d.sp +
      `</td>
            <td style="width: 15%">` +
      d.tongtien +
      `</td>
            <td style="width: 10%">` +
      d.ngaygio +
      `</td>
           <td style="width: 10%">` +
      badgeTrangThai(d.tinhTrang) +
      `</td>
            <td style="width: 10%">
                <i class="fa fa-eye" onclick="xemChiTietDonHang('` +
      d.ma +
      `')" style="color:#74b9ff; cursor:pointer; margin-right:8px;"></i>
                <i class="fa fa-print" onclick="inHoaDon('` +
      d.ma +
      `')" style="color:#28c76f; cursor:pointer; margin-right:8px;"></i>
                <i class="fa fa-check" onclick="duyet('` +
      d.ma +
      `', true)" style="cursor:pointer; margin-right:8px;"></i>
                <i class="fa fa-remove" onclick="duyet('` +
      d.ma +
      `', false)" style="cursor:pointer;"></i>
            </td>
        </tr>`;
    TONGTIEN += stringToNum(d.tongtien);
  }

  s += `</table>`;
  // Thêm dòng tổng tiền bên dưới bảng
  s += `<div style="
  text-align: right;
  padding: 15px 20px;
  margin-top: 10px;
  background: #1e293b;
  border-radius: 8px;
  font-size: 16px;
  color: #fff;
">
  Tổng doanh thu: 
  <strong style="color: #28c76f; font-size: 20px;">
    ${numToString(TONGTIEN)}
  </strong>
</div>`;
  tc.innerHTML = s;
}

function badgeTrangThai(trangThai) {
  var mau = "#64748b"; // mặc định xám
  if (normalizeStatusText(trangThai).includes("cho xu ly")) mau = "#ff9f43"; // cam
  if (normalizeStatusText(trangThai).includes("giao hang")) mau = "#28c76f"; // xanh
  if (normalizeStatusText(trangThai).includes("huy")) mau = "#ea5455"; // đỏ

  return `<span style="
    background: ${mau};
    color: #fff;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  ">${trangThai}</span>`;
}
function getListDonHang(traVeDanhSachSanPham = false) {
  var u = getListUser();
  var result = [];
  for (var i = 0; i < u.length; i++) {
    for (var j = 0; j < u[i].donhang.length; j++) {
      // Tổng tiền
      var tongtien = 0;
      for (var s of u[i].donhang[j].sp) {
        var timsp = timKiemTheoMa(list_products, s.ma);
        if (timsp.promo.name == "giareonline")
          tongtien += stringToNum(timsp.promo.value);
        else tongtien += stringToNum(timsp.price);
      }

      // Ngày giờ
      var x = new Date(u[i].donhang[j].ngaymua).toLocaleString();

      // Các sản phẩm - dạng html
      var sps = "";
      for (var s of u[i].donhang[j].sp) {
        sps +=
          `<p style="text-align: right">` +
          (timKiemTheoMa(list_products, s.ma).name + " [" + s.soluong + "]") +
          `</p>`;
      }

      // Các sản phẩm - dạng mảng
      var danhSachSanPham = [];
      for (var s of u[i].donhang[j].sp) {
        danhSachSanPham.push({
          sanPham: timKiemTheoMa(list_products, s.ma),
          soLuong: s.soluong,
        });
      }

      // Lưu vào result
      result.push({
        ma: u[i].donhang[j].ngaymua.toString(),
        khach: u[i].username,
        sp: traVeDanhSachSanPham ? danhSachSanPham : sps,
        tongtien: numToString(tongtien),
        ngaygio: x,
        tinhTrang: u[i].donhang[j].tinhTrang,
      });
    }
  }
  return result;
}

// Duyệt
function duyet(maDonHang, duyetDon) {
  var u = getListUser();
  for (var i = 0; i < u.length; i++) {
    for (var j = 0; j < u[i].donhang.length; j++) {
      if (u[i].donhang[j].ngaymua == maDonHang) {
        if (duyetDon) {
          if (u[i].donhang[j].tinhTrang == "Đang chờ xử lý") {
            u[i].donhang[j].tinhTrang = "Đã giao hàng";
          } else if (u[i].donhang[j].tinhTrang == "Đã hủy") {
            alert("Không thể duyệt đơn đã hủy !");
            return;
          }
        } else {
          if (u[i].donhang[j].tinhTrang == "Đang chờ xử lý") {
            if (
              window.confirm(
                "Bạn có chắc muốn hủy đơn hàng này. Hành động này sẽ không thể khôi phục lại !",
              )
            )
              u[i].donhang[j].tinhTrang = "Đã hủy";
          } else if (u[i].donhang[j].tinhTrang == "Đã giao hàng") {
            alert("Không thể hủy đơn hàng đã giao !");
            return;
          }
        }
        break;
      }
    }
  }

  // lưu lại
  setListUser(u);

  // vẽ lại
  addTableDonHang();
}

function locDonHangTheoKhoangNgay() {
  var from = document.getElementById("fromDate").valueAsDate;
  var to = document.getElementById("toDate").valueAsDate;

  var listTr_table = document
    .getElementsByClassName("donhang")[0]
    .getElementsByClassName("table-content")[0]
    .getElementsByTagName("tr");
  for (var tr of listTr_table) {
    var td = tr.getElementsByTagName("td")[5].innerHTML;
    var d = new Date(td);

    if (d >= from && d <= to) {
      tr.style.display = "";
    } else {
      tr.style.display = "none";
    }
  }
}

function timKiemDonHang(inp) {
  var kieuTim = document.getElementsByName("kieuTimDonHang")[0].value;
  var text = inp.value;

  // Lọc
  var vitriKieuTim = { ma: 1, khachhang: 2, trangThai: 6 };

  var listTr_table = document
    .getElementsByClassName("donhang")[0]
    .getElementsByClassName("table-content")[0]
    .getElementsByTagName("tr");
  for (var tr of listTr_table) {
    var td = tr
      .getElementsByTagName("td")
      [vitriKieuTim[kieuTim]].innerHTML.toLowerCase();

    if (td.indexOf(text.toLowerCase()) < 0) {
      tr.style.display = "none";
    } else {
      tr.style.display = "";
    }
  }
}

// Sắp xếp
function sortDonHangTable(loai) {
  var list = document
    .getElementsByClassName("donhang")[0]
    .getElementsByClassName("table-content")[0];
  var tr = list.getElementsByTagName("tr");

  quickSort(tr, 0, tr.length - 1, loai, getValueOfTypeInTable_DonHang);
  decrease = !decrease;
}

// Lấy giá trị của loại(cột) dữ liệu nào đó trong bảng
function getValueOfTypeInTable_DonHang(tr, loai) {
  var td = tr.getElementsByTagName("td");
  switch (loai) {
    case "stt":
      return Number(td[0].innerHTML);
    case "ma":
      return new Date(td[1].innerHTML); // chuyển về dạng ngày để so sánh ngày
    case "khach":
      return td[2].innerHTML.toLowerCase(); // lấy tên khách
    case "sanpham":
      return td[3].children.length; // lấy số lượng hàng trong đơn này, length ở đây là số lượng <p>
    case "tongtien":
      return stringToNum(td[4].innerHTML); // trả về dạng giá tiền
    case "ngaygio":
      return new Date(td[5].innerHTML); // chuyển về ngày
    case "trangthai":
      return td[6].innerHTML.toLowerCase(); //
  }
  return false;
}

// ====================== Khách Hàng =============================
// Vẽ bảng
function addTableKhachHang() {
  var tc = document
    .getElementsByClassName("khachhang")[0]
    .getElementsByClassName("table-content")[0];
  var s = `<table class="table-outline hideImg">`;

  var listUser = getListUser();

  for (var i = 0; i < listUser.length; i++) {
    var u = listUser[i];
    s +=
      `<tr>
            <td style="width: 5%">` +
      (i + 1) +
      `</td>
            <td style="width: 15%">` +
      u.ho +
      " " +
      u.ten +
      `</td>
            <td style="width: 20%">` +
      u.email +
      `</td>
            <td style="width: 20%">` +
      u.username +
      `</td>
            <td style="width: 10%">` +
      u.pass +
      `</td>
            <td style="width: 10%">
                <div class="tooltip">
                    <i class="fa fa-history" onclick="xemLichSuMuaHang('` +
      u.username +
      `')" style="color:#a29bfe; cursor:pointer; margin-right:8px; font-size:16px;"></i>
                <div class="tooltip">
                    <label class="switch">
                        <input type="checkbox" ` +
      (u.off ? "" : "checked") +
      ` onclick="voHieuHoaNguoiDung(this, '` +
      u.username +
      `')">
                        <span class="slider round"></span>
                    </label>
                    <span class="tooltiptext">` +
      (u.off ? "Mở" : "Khóa") +
      `</span>
                </div>
                <div class="tooltip">
                    <i class="fa fa-remove" onclick="xoaNguoiDung('` +
      u.username +
      `')"></i>
                    <span class="tooltiptext">Xóa</span>
                </div>
            </td>
        </tr>`;
  }

  s += `</table>`;
  tc.innerHTML = s;
}

// Tìm kiếm
function timKiemNguoiDung(inp) {
  var kieuTim = document.getElementsByName("kieuTimKhachHang")[0].value;
  var text = inp.value;

  // Lọc
  var vitriKieuTim = { ten: 1, email: 2, taikhoan: 3 };

  var listTr_table = document
    .getElementsByClassName("khachhang")[0]
    .getElementsByClassName("table-content")[0]
    .getElementsByTagName("tr");
  for (var tr of listTr_table) {
    var td = tr
      .getElementsByTagName("td")
      [vitriKieuTim[kieuTim]].innerHTML.toLowerCase();

    if (td.indexOf(text.toLowerCase()) < 0) {
      tr.style.display = "none";
    } else {
      tr.style.display = "";
    }
  }
}

function openThemNguoiDung() {
  // tạo overlay form thêm người dùng nếu chưa có
  var existing = document.getElementById("overlayThemNguoiDung");
  if (existing) {
    existing.style.transform = "scale(1)";
    return;
  }

  var html = `
    <div id="overlayThemNguoiDung" class="overlay" style="transform: scale(0); transform-origin: center;">
      <span class="close" onclick="document.getElementById('overlayThemNguoiDung').style.transform='scale(0)';">&times;</span>
      <table class="overlayTable table-outline table-content table-header">
        <tr><th colspan="2">Thêm người dùng (Khách hàng)</th></tr>
        <tr><td>Họ:</td><td><input type="text" id="nd_ho" /></td></tr>
        <tr><td>Tên:</td><td><input type="text" id="nd_ten" /></td></tr>
        <tr><td>Điện thoại:</td><td><input type="text" id="nd_dienthoai" /></td></tr>
        <tr><td>Địa chỉ:</td><td><input type="text" id="nd_diachi" /></td></tr>
        <tr><td>Ngày sinh:</td><td><input type="date" id="nd_ngaysinh" /></td></tr>
        <tr><td>Giới tính:</td><td><select id="nd_gioitinh">
          <option value="">Không xác định</option>
          <option value="Nam">Nam</option>
          <option value="Nữ">Nữ</option>
        </select></td></tr>
        <tr><td>Email:</td><td><input type="email" id="nd_email" /></td></tr>
        <tr><td>Tài khoản (username):</td><td><input type="text" id="nd_username" /></td></tr>
        <tr><td>Mật khẩu tạm:</td><td><input type="password" id="nd_pass" /></td></tr>
        <tr><td colspan="2" class="table-footer">
          <button type="button" onclick="themNguoiDung()">LƯU</button>
          <button type="button" style="margin-left:10px; background:#ea5455" onclick="document.getElementById('overlayThemNguoiDung').style.transform='scale(0)';">HỦY</button>
        </td></tr>
      </table>
    </div>
  `;

  // chèn dưới cùng vào admin-shell
  var parent = document.querySelector(".content-area") || document.body;
  var div = document.createElement("div");
  div.innerHTML = html;
  parent.appendChild(div.firstElementChild);
  div.firstElementChild.style.transform = "scale(1)";
}

// Thêm người dùng vào database (MySQL) qua API server.js
async function themNguoiDung() {
  try {
    var ho = document.getElementById("nd_ho").value.trim();
    var ten = document.getElementById("nd_ten").value.trim();
    var dienthoai = document.getElementById("nd_dienthoai").value.trim();
    var diachi = document.getElementById("nd_diachi").value.trim();
    var ngaysinh = document.getElementById("nd_ngaysinh").value;
    var gioitinh = document.getElementById("nd_gioitinh").value;
    var email = document.getElementById("nd_email").value.trim();
    var username = document.getElementById("nd_username").value.trim();
    var pass = document.getElementById("nd_pass").value;

    if (!ho || !ten || !email || !username || !pass) {
      alert("Vui lòng nhập đầy đủ: Họ, Tên, Email, Username, Mật khẩu tạm.");
      return;
    }

    // API đăng ký trong server.js yêu cầu thêm token và xác minh, nhưng hiện tại admin muốn tạo ngay.
    // Ta vẫn dùng /api/auth/dang-ky (có thể tạo user và gửi mail kích hoạt).
    // Nếu DB của bạn có cột 'password' và luồng admin cần đặt pass luôn, cần chỉnh server.js.

    var res = await fetch("/api/auth/dang-ky", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        email,
        tennd: ho + " " + ten,
        dienthoai: dienthoai || null,
        diachi: diachi || null,
        ngaysinh: ngaysinh || null,
        gioitinh: gioitinh || null,
      }),
    });

    var data = await res.json();
    if (!res.ok) {
      alert(data.message || "Thêm người dùng thất bại");
      return;
    }

    alert(data.message || "Thêm người dùng thành công!");
    document.getElementById("overlayThemNguoiDung").style.transform =
      "scale(0)";

    // Vì admin UI hiện tại vẫn render từ localStorage (ListUser). Bước tiếp theo cần đồng bộ DB->UI.
    // Hiện dự án chưa có API GET list nguoidung cho admin, nên chỉ đóng form và hiển thị thông báo.
  } catch (e) {
    console.error(e);
    alert("Lỗi khi thêm người dùng: " + e.message);
  }
}

// vô hiệu hóa người dùng (tạm dừng, không cho đăng nhập vào)
function voHieuHoaNguoiDung(inp, taikhoan) {
  var listUser = getListUser();
  for (var u of listUser) {
    if (u.username == taikhoan) {
      let value = !inp.checked;
      u.off = value;
      setListUser(listUser);

      setTimeout(
        () =>
          alert(
            `${value ? "Khoá" : "Mở khoá"} tải khoản ${u.username} thành công.`,
          ),
        500,
      );
      break;
    }
  }
  var span = inp.parentElement.nextElementSibling;
  span.innerHTML = inp.checked ? "Khóa" : "Mở";
}

// Xóa người dùng
function xoaNguoiDung(taikhoan) {
  if (
    window.confirm(
      "Xác nhận xóa " +
        taikhoan +
        "? \nMọi dữ liệu về " +
        taikhoan +
        " sẽ mất! Bao gồm cả những đơn hàng của " +
        taikhoan,
    )
  ) {
    var listuser = getListUser();
    for (var i = 0; i < listuser.length; i++) {
      if (listuser[i].username == taikhoan) {
        listuser.splice(i, 1); // xóa
        setListUser(listuser); // lưu thay đổi
        localStorage.removeItem("CurrentUser"); // đăng xuất khỏi tài khoản hiện tại (current user)
        addTableKhachHang(); // vẽ lại bảng khách hàng
        addTableDonHang(); // vẽ lại bảng đơn hàng
        return;
      }
    }
  }
}

// Sắp xếp
function sortKhachHangTable(loai) {
  var list = document
    .getElementsByClassName("khachhang")[0]
    .getElementsByClassName("table-content")[0];
  var tr = list.getElementsByTagName("tr");

  quickSort(tr, 0, tr.length - 1, loai, getValueOfTypeInTable_KhachHang);
  decrease = !decrease;
}

function getValueOfTypeInTable_KhachHang(tr, loai) {
  var td = tr.getElementsByTagName("td");
  switch (loai) {
    case "stt":
      return Number(td[0].innerHTML);
    case "hoten":
      return td[1].innerHTML.toLowerCase();
    case "email":
      return td[2].innerHTML.toLowerCase();
    case "taikhoan":
      return td[3].innerHTML.toLowerCase();
    case "matkhau":
      return td[4].innerHTML.toLowerCase();
  }
  return false;
}

// ================== Sort ====================
// https://github.com/HoangTran0410/First_html_css_js/blob/master/sketch.js
var decrease = true; // Sắp xếp giảm dần

// loại là tên cột, func là hàm giúp lấy giá trị từ cột loai
function quickSort(arr, left, right, loai, func) {
  var pivot, partitionIndex;

  if (left < right) {
    pivot = right;
    partitionIndex = partition(arr, pivot, left, right, loai, func);

    //sort left and right
    quickSort(arr, left, partitionIndex - 1, loai, func);
    quickSort(arr, partitionIndex + 1, right, loai, func);
  }
  return arr;
}

function partition(arr, pivot, left, right, loai, func) {
  var pivotValue = func(arr[pivot], loai),
    partitionIndex = left;

  for (var i = left; i < right; i++) {
    if (
      (decrease && func(arr[i], loai) > pivotValue) ||
      (!decrease && func(arr[i], loai) < pivotValue)
    ) {
      swap(arr, i, partitionIndex);
      partitionIndex++;
    }
  }
  swap(arr, right, partitionIndex);
  return partitionIndex;
}

function swap(arr, i, j) {
  var tempi = arr[i].cloneNode(true);
  var tempj = arr[j].cloneNode(true);
  arr[i].parentNode.replaceChild(tempj, arr[i]);
  arr[j].parentNode.replaceChild(tempi, arr[j]);
}

// ================= các hàm thêm ====================
// Chuyển khuyến mãi vễ dạng chuỗi tiếng việt
function promoToStringValue(pr) {
  switch (pr.name) {
    case "tragop":
      return "Góp " + pr.value + "%";
    case "giamgia":
      return "Giảm " + pr.value;
    case "giareonline":
      return "Online (" + pr.value + ")";
    case "moiramat":
      return "Mới";
  }
  return "";
}

function progress(percent, bg, width, height) {
  return (
    `<div class="progress" style="width: ` +
    width +
    `; height:` +
    height +
    `">
                <div class="progress-bar bg-info" style="width: ` +
    percent +
    `%; background-color:` +
    bg +
    `"></div>
            </div>`
  );
}

// for(var i = 0; i < list_products.length; i++) {
//     list_products[i].masp = list_products[i].company.substring(0, 3) + vitriCompany(list_products[i], i);
// }

// console.log(JSON.stringify(list_products));

var chartInstances = [];
var ADMIN_THEME_KEY = "adminTheme";
var TAB_TITLE_MAP = {
  "Trang Chu": "Tong quan he thong",
  "San Pham": "Quan ly san pham",
  "Don Hang": "Quan ly don hang",
  "Khach Hang": "Quan ly khach hang",
};

function getAdminTheme() {
  return window.localStorage.getItem(ADMIN_THEME_KEY) || "dark";
}

function setAdminTheme(theme) {
  var isLight = theme === "light";
  document.body.classList.toggle("theme-light", isLight);
  document.body.classList.toggle("theme-dark", !isLight);

  var toggle = document.getElementById("themeToggle");
  var label = document.getElementById("themeLabel");
  var heroText = document.getElementById("heroThemeText");

  if (toggle) toggle.checked = isLight;
  if (label) label.textContent = isLight ? "Light mode" : "Dark mode";
  if (heroText) heroText.textContent = isLight ? "Light" : "Dark";
}

function applySavedTheme() {
  setAdminTheme(getAdminTheme());
}

function toggleAdminTheme() {
  var nextTheme = document.getElementById("themeToggle").checked
    ? "light"
    : "dark";
  window.localStorage.setItem(ADMIN_THEME_KEY, nextTheme);
  setAdminTheme(nextTheme);
  addThongKe();
}

function getThemeChartColors() {
  var light = document.body.classList.contains("theme-light");
  return {
    title: light ? "#142033" : "#ebf2ff",
    ticks: light ? "#405067" : "#c9d6eb",
    grid: light ? "rgba(20, 32, 51, 0.12)" : "rgba(235, 242, 255, 0.08)",
  };
}

function clearCharts() {
  while (chartInstances.length) {
    chartInstances.pop().destroy();
  }
}

function normalizeStatusText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function renderAdminStats() {
  var stats = document.getElementById("adminStats");
  if (!stats) return;

  var listUser = getListUser();
  var listDonHang = getListDonHang();
  var activeUsers = listUser.filter((u) => !u.off).length;
  var choXuLy = listDonHang.filter((d) =>
    normalizeStatusText(d.tinhTrang).includes("cho xu ly"),
  ).length;
  var daGiao = listDonHang.filter((d) =>
    normalizeStatusText(d.tinhTrang).includes("giao hang"),
  ).length;

  stats.innerHTML = `
    <article class="stat-card">
      <p>San pham</p>
      <strong>${list_products.length}</strong>
      <span>So mat hang dang hien co</span>
    </article>
    <article class="stat-card">
      <p>Khach hang</p>
      <strong>${activeUsers}</strong>
      <span>Tai khoan dang hoat dong</span>
    </article>
    <article class="stat-card">
      <p>Don cho xu ly</p>
      <strong>${choXuLy}</strong>
      <span>Can admin kiem tra</span>
    </article>
    <article class="stat-card">
      <p>Da giao</p>
      <strong>${daGiao}</strong>
      <span>Don hang hoan tat</span>
    </article>
  `;
}

addChart = function (id, chartOption) {
  var ctx = document.getElementById(id).getContext("2d");
  var chart = new Chart(ctx, chartOption);
  chartInstances.push(chart);
};

createChartConfig = function (
  title = "Title",
  charType = "bar",
  labels = ["nothing"],
  data = [2],
  colors = ["red"],
) {
  var theme = getThemeChartColors();
  return {
    type: charType,
    data: {
      labels: labels,
      datasets: [
        {
          label: title,
          data: data,
          backgroundColor: colors,
          borderColor: colors,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      title: {
        fontColor: theme.title,
        fontSize: 25,
        display: true,
        text: title,
      },
      legend: {
        labels: {
          fontColor: theme.ticks,
        },
      },
      scales: {
        yAxes: [
          {
            ticks: {
              beginAtZero: true,
              fontColor: theme.ticks,
            },
            gridLines: {
              color: theme.grid,
            },
          },
        ],
        xAxes: [
          {
            ticks: {
              fontColor: theme.ticks,
            },
            gridLines: {
              color: theme.grid,
            },
          },
        ],
      },
    },
  };
};

addThongKe = function () {
  clearCharts();
  var danhSachDonHang = getListDonHang(true);
  var thongKeHang = {};

  danhSachDonHang.forEach((donHang) => {
    if (normalizeStatusText(donHang.tinhTrang).includes("huy")) return;

    donHang.sp.forEach((sanPhamTrongDonHang) => {
      let tenHang = sanPhamTrongDonHang.sanPham.company;
      let soLuong = sanPhamTrongDonHang.soLuong;
      let donGia = stringToNum(sanPhamTrongDonHang.sanPham.price);
      let thanhTien = soLuong * donGia;

      if (!thongKeHang[tenHang]) {
        thongKeHang[tenHang] = {
          soLuongBanRa: 0,
          doanhThu: 0,
        };
      }

      thongKeHang[tenHang].soLuongBanRa += soLuong;
      thongKeHang[tenHang].doanhThu += thanhTien;
    });
  });

  let labels = Object.keys(thongKeHang);
  let values = Object.values(thongKeHang);
  let colors = getListRandomColor(labels.length || 1);

  addChart(
    "myChart1",
    createChartConfig(
      "So luong ban ra",
      "bar",
      labels,
      values.map((_) => _.soLuongBanRa),
      colors,
    ),
  );

  addChart(
    "myChart2",
    createChartConfig(
      "Doanh thu",
      "doughnut",
      labels,
      values.map((_) => _.doanhThu),
      colors,
    ),
  );

  addChart(
    "myChart3",
    createChartConfig(
      "Phan bo doanh thu",
      "pie",
      labels,
      values.map((_) => _.doanhThu),
      colors,
    ),
  );

  addChart(
    "myChart4",
    createChartConfig(
      "San luong theo hang",
      "line",
      labels,
      values.map((_) => _.soLuongBanRa),
      colors,
    ),
  );
};

openTab = function (nameTab) {
  var main = document.getElementsByClassName("main")[0].children;
  for (var e of main) {
    e.style.display = "none";
  }

  switch (nameTab) {
    case "Trang Chu":
      document.getElementById("pageTitle") &&
        (document.getElementById("pageTitle").textContent =
          TAB_TITLE_MAP[nameTab] || "Admin panel");
      document.getElementsByClassName("home")[0].style.display = "block";
      break;
    case "San Pham":
      document.getElementsByClassName("sanpham")[0].style.display = "block";
      break;
    case "Don Hang":
      document.getElementsByClassName("donhang")[0].style.display = "block";
      break;
    case "Khach Hang":
      document.getElementsByClassName("khachhang")[0].style.display = "block";
      break;
    case "Banner":
      document.getElementsByClassName("banner")[0].style.display = "block";
      addTableBanners(); // Gọi hàm vẽ bảng banner khi mở tab
      break;
    case "Hãng & Specs":
      document.getElementsByClassName("hangspecs")[0].style.display = "block";
      hienThiDanhSachHangSpecs(); // dùng hàm dùng key "DanhSachHangSpecs"
      break;
  }

  var title = document.getElementById("pageTitle");
  if (title) title.textContent = TAB_TITLE_MAP[nameTab] || "Admin panel";
};

window.onload = function () {
  list_products = getListProducts() || list_products;
  adminInfo = getListAdmin() || adminInfo;

  addEventChangeTab();

  if (window.localStorage.getItem("admin")) {
    applySavedTheme();
    addTableProducts();
    addTableDonHang();
    addTableKhachHang();
    addThongKe();
    renderAdminStats();
    // --- CHÈN THÊM 2 DÒNG NÀY ---
    capNhatSelectHangTrongSanPham();
    // Gán sự kiện lắng nghe: khi thay đổi hãng ở form sản phẩm thì tự động điền cấu hình
    var selectHangSp =
      document.getElementById("chonHangSanPham") ||
      document.querySelector(".sanpham select");
    if (selectHangSp) {
      selectHangSp.addEventListener("change", tuDongDienThongSo);
    }
    openTab("Trang Chu");
  } else {
    document.body.innerHTML =
      '<h1 style="color:red; width:100%; text-align:center; margin:50px;">Truy cap bi tu choi..</h1>';
  }
};

var _oldThemSanPham = themSanPham;
themSanPham = function () {
  _oldThemSanPham();
  renderAdminStats();
};

var _oldXoaSanPham = xoaSanPham;
xoaSanPham = function (masp, tensp) {
  _oldXoaSanPham(masp, tensp);
  renderAdminStats();
};

var _oldDuyet = duyet;
duyet = function (maDonHang, duyetDon) {
  _oldDuyet(maDonHang, duyetDon);
  renderAdminStats();
  addThongKe();
};

var _oldXoaNguoiDung = xoaNguoiDung;
xoaNguoiDung = function (taikhoan) {
  _oldXoaNguoiDung(taikhoan);
  renderAdminStats();
};

var _oldVoHieuHoaNguoiDung = voHieuHoaNguoiDung;
voHieuHoaNguoiDung = function (inp, taikhoan) {
  _oldVoHieuHoaNguoiDung(inp, taikhoan);
  renderAdminStats();
};
// ========================== Quản Lý Banner ========================

// Lấy danh sách banner từ localStorage hoặc mặc định nếu chưa có
function getListBanners() {
  return JSON.parse(window.localStorage.getItem("listBanners")) || [];
}

function setListBanners(l) {
  window.localStorage.setItem("listBanners", JSON.stringify(l));
}
// Hàm vẽ bảng danh sách Banner trong Admin
function addTableBanners() {
  var tc = document
    .getElementsByClassName("banner")[0]
    .getElementsByClassName("table-content")[0];
  var s = `<table class="table-outline">
            <thead>
                <tr>
                    <th style="width: 5%">STT</th>
                    <th style="width: 15%">Hình ảnh</th>
                    <th style="width: 40%">Liên kết</th>
                    <th style="width: 20%">Ngày hết hạn</th>
                    <th style="width: 20%">Hành động</th>
                </tr>
            </thead>
            <tbody>`;

  var listBanner = JSON.parse(window.localStorage.getItem("listBanner")) || [];

  if (listBanner.length === 0) {
    s += `<tr><td colspan="5" style="text-align:center">Chưa có banner nào</td></tr>`;
  } else {
    var homNay = new Date().toISOString().split("T")[0]; // Lấy ngày hiện tại (YYYY-MM-DD)

    for (var i = 0; i < listBanner.length; i++) {
      var b = listBanner[i];
      // Nếu quá hạn thì hiển thị chữ màu đỏ để Admin biết đi gia hạn
      var styleNgay =
        b.ngayHetHan < homNay ? "color: #ea5455; font-weight: bold;" : "";
      var statusText = b.ngayHetHan < homNay ? " (Quá hạn)" : "";

      s += `<tr>
                <td style="text-align: center;">${i + 1}</td>
                <td style="text-align: center;"><img src="${b.img}" style="max-width:100px; max-height: 50px;"></td>
                <td>${b.link}</td>
                <td style="text-align: center; ${styleNgay}">${b.ngayHetHan}${statusText}</td>
                <td style="text-align: center; font-size: 16px;">
                    <i class="fa fa-pencil" title="Sửa / Gia hạn" onclick="suaBanner(${i})" style="cursor:pointer; color:#ff9f43; margin-right: 15px;"></i>
                    <i class="fa fa-trash" title="Xóa" onclick="xoaBanner(${i})" style="cursor:pointer; color:#ea5455;"></i>
                </td>
            </tr>`;
    }
  }

  s += `</tbody></table>`;
  tc.innerHTML = s;
}

// Hàm xử lý khi ấn nút Lưu (Dùng chung cho cả Thêm mới và Cập nhật/Gia hạn)
function themHoacSuaBanner() {
  var imgInput = document.getElementById("inputAnhBanner");
  var linkInput = document.getElementById("inputLinkBanner");
  var dateInput = document.getElementById("inputNgayHetHan");
  var editIndex = parseInt(document.getElementById("editBannerIndex").value);
  var link = document.getElementById("inputLinkBanner").value;
  // Thẻ select vẫn dùng .value để lấy ra chuỗi "index.html?company=Apple" khi khách chọn Apple

  if (!dateInput.value) {
    alert("Vui lòng chọn ngày hết hạn hiển thị!");
    return;
  }

  var listBanner = JSON.parse(window.localStorage.getItem("listBanner")) || [];

  // Định nghĩa hành động lưu dữ liệu
  var luuData = function (boxAnh) {
    var bannerData = {
      img: boxAnh,
      link: linkInput.value || "index.html",
      ngayHetHan: dateInput.value,
    };

    if (editIndex === -1) {
      // Trường hợp: THÊM MỚI
      listBanner.push(bannerData);
      alert("Thêm banner mới thành công!");
    } else {
      // Trường hợp: SỬA / GIA HẠN
      listBanner[editIndex] = bannerData;
      alert("Cập nhật thông tin và gia hạn banner thành công!");
    }

    window.localStorage.setItem("listBanner", JSON.stringify(listBanner));
    addTableBanners();
    huySuaBanner(); // Reset lại form về trạng thái Thêm mới
  };

  // Kiểm tra xem người dùng có upload ảnh mới hay không
  if (imgInput.files && imgInput.files[0]) {
    var reader = new FileReader();
    reader.onload = function (e) {
      luuData(e.target.result);
    };
    reader.readAsDataURL(imgInput.files[0]);
  } else {
    if (editIndex !== -1) {
      // Nếu đang sửa và không chọn ảnh mới, giữ lại ảnh cũ
      luuData(listBanner[editIndex].img);
    } else {
      alert("Vui lòng chọn hình ảnh cho banner mới!");
    }
  }
}

// Ấn nút chiếc bút chì: Đổ dữ liệu cũ lên Form để chỉnh sửa/gia hạn ngày
function suaBanner(index) {
  var listBanner = JSON.parse(window.localStorage.getItem("listBanner")) || [];
  var b = listBanner[index];

  document.getElementById("formBannerTitle").innerText = "Sửa & Gia Hạn Banner";
  document.getElementById("editBannerIndex").value = index;
  document.getElementById("inputLinkBanner").value = b.link;
  document.getElementById("inputNgayHetHan").value = b.ngayHetHan;

  // Hiển thị ảnh cũ bên dưới ô input file để biết đang sửa ảnh nào
  document.getElementById("previewAnhBanner").innerHTML =
    `<img src="${b.img}" style="max-width: 150px; border: 1px solid #ccc; margin-top:5px;">`;

  document.getElementById("btnHuySuaBanner").style.display = "inline-block";
  document.getElementById("btnLuuBanner").innerHTML =
    `<i class="fa fa-save"></i> Cập nhật`;
  document.getElementById("inputLinkBanner").value = b.link;

  // Gợi ý thêm: Đổi tiêu đề form thành "Sửa Banner" để khách biết họ đang sửa chứ không phải thêm mới
  document.getElementById("formBannerTitle").innerText = "Sửa Banner";
  document.getElementById("btnHuySuaBanner").style.display = "inline-block";
  document.getElementById("editBannerIndex").value = index;
}

// Reset form về trạng thái ban đầu (Thêm mới)
function huySuaBanner() {
  document.getElementById("formBannerTitle").innerText = "Thêm Banner Mới";
  document.getElementById("editBannerIndex").value = "-1";
  document.getElementById("inputAnhBanner").value = "";
  document.getElementById("inputLinkBanner").value = "index.html";
  document.getElementById("inputNgayHetHan").value = "";
  document.getElementById("previewAnhBanner").innerHTML = "";

  document.getElementById("btnHuySuaBanner").style.display = "none";
  document.getElementById("btnLuuBanner").innerHTML =
    `<i class="fa fa-plus"></i> Lưu Banner`;
}

// Hàm xóa Banner
function xoaBanner(index) {
  if (confirm("Bạn có chắc muốn xóa banner này?")) {
    var listBanner =
      JSON.parse(window.localStorage.getItem("listBanner")) || [];
    listBanner.splice(index, 1);
    window.localStorage.setItem("listBanner", JSON.stringify(listBanner));
    addTableBanners();
    huySuaBanner();
  }
}

// ========================== QUẢN LÝ HÃNG & THÔNG SỐ MẪU ========================

// 1. Lấy danh sách hãng kèm thông số kỹ thuật mẫu từ LocalStorage
function getListHangSpecs() {
  return (
    JSON.parse(window.localStorage.getItem("listHangSpecs")) || [
      // Dữ liệu mẫu ban đầu để bạn dễ hình dung
      {
        tenHang: "Apple",
        kichThuoc: "6.1 inch",
        congNghe: "OLED Super Retina XDR",
        camSau: "48MP + 12MP",
        camTruoc: "12MP",
        chipset: "Apple A16 Bionic",
        boNho: "128GB",
        pin: "3200 mAh",
        heDieuHanh: "iOS",
        doPhanGiai: "2556 x 1179 Pixels",
        tinhNang: "Dynamic Island, HDR10",
      },
    ]
  );
}

function setListHangSpecs(l) {
  window.localStorage.setItem("listHangSpecs", JSON.stringify(l));
}

// 2. Hàm vẽ bảng danh sách Hãng & Specs ở Tab Quản lý mới
function addTableHangSpecs() {
  var tc = document.querySelector(".hangspecs .table-content");
  if (!tc) return;

  var s = `<table class="table-outline">
                <thead>
                    <tr>
                        <th style="width: 5%">STT</th>
                        <th style="width: 15%">Tên Hãng</th>
                        <th style="width: 25%">Chipset Mẫu</th>
                        <th style="width: 20%">Hệ Điều Hành</th>
                        <th style="width: 20%">Bộ Nhớ Trong</th>
                        <th style="width: 15%">Hành Động</th>
                    </tr>
                </thead>
                <tbody>`;

  var list = getListHangSpecs();

  if (list.length === 0) {
    s += `<tr><td colspan="6" style="text-align:center">Chưa có hãng nào được định nghĩa thông số</td></tr>`;
  } else {
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      s += `<tr>
                    <td style="text-align: center;">${i + 1}</td>
                    <td style="font-weight: bold; text-align: center;">${h.tenHang}</td>
                    <td>${h.chipset}</td>
                    <td style="text-align: center;">${h.heDieuHanh}</td>
                    <td style="text-align: center;">${h.boNho}</td>
                    <td style="text-align: center; font-size: 16px;">
                        <i class="fa fa-pencil" title="Sửa thông số" onclick="suaHangSpecs(${i})" style="cursor:pointer; color:#ff9f43; margin-right: 15px;"></i>
                        <i class="fa fa-trash" title="Xóa" onclick="xoaHangSpecs(${i})" style="cursor:pointer; color:#ea5455;"></i>
                    </td>
                </tr>`;
    }
  }
  s += `</tbody></table>`;
  tc.innerHTML = s;
}

// 3. Hàm Lưu (Thêm mới hoặc Cập nhật thông số Hãng)
function luuHangSpecs() {
  var editIndex = parseInt(document.getElementById("editSpecsIndex").value, 10);

  var tenHang = document.getElementById("inputTenHangSpecs").value.trim();
  if (!tenHang) {
    alert("Vui lòng nhập tên Hãng!");
    return;
  }

  var specsData = {
    tenHang: tenHang,
    kichThuoc: document.getElementById("inputKichThuocSpecs").value.trim(),
    congNghe: document.getElementById("inputCongNgheSpecs").value.trim(),
    camSau: document.getElementById("inputCamSauSpecs").value.trim(),
    camTruoc: document.getElementById("inputCamTruocSpecs").value.trim(),
    chipset: document.getElementById("inputChipsetSpecs").value.trim(),
    boNho: document.getElementById("inputBoNhoSpecs").value.trim(),
    pin: document.getElementById("inputPinSpecs").value.trim(),
    heDieuHanh: document.getElementById("inputHdhSpecs").value.trim(),
    doPhanGiai: document.getElementById("inputDpgSpecs").value.trim(),
    tinhNang: document.getElementById("inputTinhNangSpecs").value.trim(),
  };

  var list = getListHangSpecs();

  if (editIndex === -1) {
    // Kiểm tra trùng tên hãng khi thêm mới
    var trung = list.some(
      (item) => item.tenHang.toLowerCase() === tenHang.toLowerCase(),
    );
    if (trung) {
      alert("Hãng này đã tồn tại cấu hình mẫu!");
      return;
    }
    list.push(specsData);
    alert("Thêm cấu hình hãng thành công!");
  } else {
    list[editIndex] = specsData;
    alert("Cập nhật cấu hình hãng thành công!");
  }

  setListHangSpecs(list);
  addTableHangSpecs();
  huySuaHangSpecs();
  capNhatSelectHangTrongSanPham(); // Đồng bộ ngay sang ô chọn ở form sản phẩm
}

function suaHangSpecs(index) {
  var list = getListHangSpecs();
  var h = list[index];

  document.getElementById("formSpecsTitle").innerText =
    "Sửa Thông Số Hãng: " + h.tenHang;
  document.getElementById("editSpecsIndex").value = index;

  document.getElementById("inputTenHangSpecs").value = h.tenHang;
  document.getElementById("inputKichThuocSpecs").value = h.kichThuoc;
  document.getElementById("inputCongNgheSpecs").value = h.congNghe;
  document.getElementById("inputCamSauSpecs").value = h.camSau;
  document.getElementById("inputCamTruocSpecs").value = h.camTruoc;
  document.getElementById("inputChipsetSpecs").value = h.chipset;
  document.getElementById("inputBoNhoSpecs").value = h.boNho;
  document.getElementById("inputPinSpecs").value = h.pin;
  document.getElementById("inputHdhSpecs").value = h.heDieuHanh;
  document.getElementById("inputDpgSpecs").value = h.doPhanGiai;
  document.getElementById("inputTinhNangSpecs").value = h.tinhNang;

  document.getElementById("btnHuySpecs").style.display = "inline-block";
  document.getElementById("btnLuuSpecs").innerHTML =
    `<i class="fa fa-save"></i> Cập nhật`;
}

function huySuaHangSpecs() {
  document.getElementById("formSpecsTitle").innerText =
    "Định Nghĩa Thông Số Hãng";
  document.getElementById("editSpecsIndex").value = "-1";

  // Reset toàn bộ input form cấu hình
  var inputs = document.querySelectorAll(".form-specs-container input");
  inputs.forEach((inp) => (inp.value = ""));

  document.getElementById("btnHuySpecs").style.display = "none";
  document.getElementById("btnLuuSpecs").innerHTML =
    `<i class="fa fa-plus"></i> Lưu Cấu Hình`;
}

function xoaHangSpecs(index) {
  if (confirm("Bạn có chắc muốn xóa hãng và bộ thông số mẫu này?")) {
    var list = getListHangSpecs();
    list.splice(index, 1);
    setListHangSpecs(list);
    addTableHangSpecs();
    huySuaHangSpecs();
    capNhatSelectHangTrongSanPham();
  }
}

// 4. Đồng bộ danh sách Hãng vào thẻ <select> của Form Thêm Sản Phẩm
function capNhatSelectHangTrongSanPham() {
  // Tìm thẻ select chọn Hãng ở form Thêm sản phẩm (Dựa vào ảnh 1 của bạn)
  // Giả sử thẻ select đó có id hoặc nằm trong form, ở đây ta bổ sung id cho nó dễ tìm
  var selectHangSp =
    document.getElementById("chonHangSanPham") ||
    document.querySelector(".sanpham select");
  if (!selectHangSp) return;

  var list = getListHangSpecs();
  var s = `<option value="">-- Chọn Hãng --</option>`;
  list.forEach((h) => {
    s += `<option value="${h.tenHang}">${h.tenHang}</option>`;
  });
  selectHangSp.innerHTML = s;
}
function tuDongDienThongSo() {
  var selectHang = document.querySelector(
    "#khungThemSanPham select[name='chonCompany']",
  );
  if (!selectHang) return;

  var tenHangDuocChon = selectHang.value;
  if (!tenHangDuocChon) return;

  var dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  var specsMatch = dsHang.find(function (h) {
    return h.tenHang === tenHangDuocChon;
  });

  if (!specsMatch) return;

  // Điền thẳng vào id — không cần đếm tr nữa
  document.getElementById("them_kichthuoc").value = specsMatch.kichThuoc || "";
  document.getElementById("them_congnghe").value = specsMatch.congNghe || "";
  document.getElementById("them_camsau").value = specsMatch.camSau || "";
  document.getElementById("them_camtruoc").value = specsMatch.camTruoc || "";
  document.getElementById("them_chipset").value = specsMatch.chipset || "";
  document.getElementById("them_bonho").value = specsMatch.boNho || "";
  document.getElementById("them_pin").value = specsMatch.pin || "";
  document.getElementById("them_hdh").value = specsMatch.hdh || "";
  document.getElementById("them_dpg").value = specsMatch.dpg || "";
  document.getElementById("them_tinhnang").value = specsMatch.tinhNangMh || "";
}
// Hàm kết xuất mảng thành bảng HTML đổ vào vùng chứa bên phải (.hangspecs .table-content)
function hienThiDanhSachHangSpecs() {
  const dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  const containerTable = document.querySelector(".hangspecs .table-content");

  if (!containerTable) return; // Đảm bảo không bị lỗi nếu cấu trúc HTML chưa khớp

  if (dsHang.length === 0) {
    containerTable.innerHTML = `<p style="color: #64748b; text-align: center; padding: 20px;">Chưa có cấu hình mẫu của hãng nào.</p>`;
    return;
  }
  let html = `
        <table style="width: 100%; border-collapse: collapse; color: #fff; text-align: left; min-width: 550px;">
            <thead>
                <tr style="background: #0f172a; border-bottom: 2px solid #334155;">
                    <th style="padding: 12px;">STT</th>
                    <th style="padding: 12px;">Tên Hãng</th>
                    <th style="padding: 12px;">Tên Model</th>
                    <th style="padding: 12px;">Chipset</th>
                    <th style="padding: 12px;">Bộ Nhớ</th>
                    <th style="padding: 12px;">Pin</th>
                    <th style="padding: 12px; text-align: center;">Hành động</th>
                </tr>
            </thead>
            <tbody>
    `;

  dsHang.forEach((hang, index) => {
    html += `
            <tr style="border-bottom: 1px solid #334155; transition: background 0.2s;" onmouseover="this.style.backgroundColor='#334155'" onmouseout="this.style.backgroundColor='transparent'">
                <td style="padding: 12px;">${index + 1}</td>
                <td style="padding: 12px; font-weight: bold; color: #ff9f43;">${hang.tenHang}</td>
                <td style="padding: 12px;">${hang.tenModel || "<i style='color:#64748b'>Chưa có</i>"}</td>
                <td style="padding: 12px;">${hang.chipset}</td>
                <td style="padding: 12px;">${hang.boNho}</td>
                <td style="padding: 12px;">${hang.pin}</td>
                <td style="padding: 12px; text-align: center;">
                    <button onclick="chuanBiSuaHangSpecs(${index})" style="background: #ff9f43; color: #fff; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; margin-right: 5px;"><i class="fa fa-pencil"></i></button>
                    <button onclick="xoaHangSpecs(${index})" style="background: #ea5455; color: #fff; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer;"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `;
  });

  html += `</tbody></table>`;
  containerTable.innerHTML = html;
}

function luuHangSpecs() {
  const tenHang = document.getElementById("inputTenHangSpecs").value.trim();
  const tenModel = document.getElementById("inputTenModelSpecs").value.trim();

  if (!tenHang) {
    alert("Vui lòng điền tên Hãng!");
    return;
  }
  if (!tenModel) {
    alert("Vui lòng điền tên Model!");
    return;
  }

  const dataForm = {
    tenHang: tenHang,
    tenModel: tenModel,
    kichThuoc: document.getElementById("inputKichThuocSpecs").value.trim(),
    congNghe: document.getElementById("inputCongNgheSpecs").value.trim(),
    camSau: document.getElementById("inputCamSauSpecs").value.trim(),
    camTruoc: document.getElementById("inputCamTruocSpecs").value.trim(),
    chipset: document.getElementById("inputChipsetSpecs").value.trim(),
    boNho: document.getElementById("inputBoNhoSpecs").value.trim(),
    pin: document.getElementById("inputPinSpecs").value.trim(),
    hdh: document.getElementById("inputHdhSpecs").value.trim(),
    dpg: document.getElementById("inputDpgSpecs").value.trim(),
    tinhNangMh: document.getElementById("inputTinhNangSpecs").value.trim(),
  };

  let dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  const editIndex = parseInt(document.getElementById("editSpecsIndex").value);

  if (editIndex === -1) {
    const checkTrung = dsHang.some(
      (h) => h.tenModel && h.tenModel.toLowerCase() === tenModel.toLowerCase(),
    );
    if (checkTrung) {
      alert("Model này đã tồn tại!");
      return;
    }
    dsHang.push(dataForm);
    alert("Thêm thành công!");
  } else {
    dsHang[editIndex] = dataForm;
    alert("Cập nhật thành công!");
  }

  localStorage.setItem("DanhSachHangSpecs", JSON.stringify(dsHang));
  clearFormHangSpecs();
  hienThiDanhSachHangSpecs();
}

function goiYModel(text) {
  var goiYDiv = document.getElementById("goiYModelList");
  if (!text || text.length < 1) {
    goiYDiv.style.display = "none";
    return;
  }

  var dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  var ketQua = dsHang.filter(function (h) {
    return h.tenModel && h.tenModel.toLowerCase().includes(text.toLowerCase());
  });

  if (ketQua.length === 0) {
    goiYDiv.style.display = "none";
    return;
  }

  var html = "";
  ketQua.forEach(function (h) {
    html += `<div onclick="chonModel('${h.tenModel}')" style="
      padding: 10px 15px;
      cursor: pointer;
      color: #fff;
      border-bottom: 1px solid #334155;
    " onmouseover="this.style.background='#334155'"
       onmouseout="this.style.background='transparent'">
      <strong style="color:#ff9f43">${h.tenHang}</strong> — ${h.tenModel}
    </div>`;
  });

  goiYDiv.innerHTML = html;
  goiYDiv.style.display = "block";
}

function chonModel(tenModel) {
  var dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  var specsMatch = dsHang.find(function (h) {
    return h.tenModel === tenModel;
  });
  if (!specsMatch) return;

  // Điền tên sản phẩm
  document.getElementById("them_tensp").value = tenModel;

  // Ẩn dropdown
  document.getElementById("goiYModelList").style.display = "none";

  // Điền hãng vào select
  var selectHang = document.querySelector(
    "#khungThemSanPham select[name='chonCompany']",
  );
  if (selectHang) {
    selectHang.value = specsMatch.tenHang;
    autoMaSanPham(specsMatch.tenHang);
  }

  // Điền thông số kỹ thuật
  document.getElementById("them_kichthuoc").value = specsMatch.kichThuoc || "";
  document.getElementById("them_congnghe").value = specsMatch.congNghe || "";
  document.getElementById("them_camsau").value = specsMatch.camSau || "";
  document.getElementById("them_camtruoc").value = specsMatch.camTruoc || "";
  document.getElementById("them_chipset").value = specsMatch.chipset || "";
  document.getElementById("them_bonho").value = specsMatch.boNho || "";
  document.getElementById("them_pin").value = specsMatch.pin || "";
  document.getElementById("them_hdh").value = specsMatch.hdh || "";
  document.getElementById("them_dpg").value = specsMatch.dpg || "";
  document.getElementById("them_tinhnang").value = specsMatch.tinhNangMh || "";
}

// Ẩn dropdown khi click ra ngoài
document.addEventListener("click", function (e) {
  var goiYDiv = document.getElementById("goiYModelList");
  if (goiYDiv && !goiYDiv.contains(e.target) && e.target.id !== "them_tensp") {
    goiYDiv.style.display = "none";
  }
});

// Đổ dữ liệu từ bảng ngược lại các ô input để tiến hành sửa hành trình
function chuanBiSuaHangSpecs(index) {
  const dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  const currentItem = dsHang[index];

  document.getElementById("formSpecsTitle").innerText =
    "Sửa Hãng: " + currentItem.tenHang;
  document.getElementById("editSpecsIndex").value = index;

  document.getElementById("inputTenHangSpecs").value = currentItem.tenHang;
  document.getElementById("inputKichThuocSpecs").value = currentItem.kichThuoc;
  document.getElementById("inputCongNgheSpecs").value = currentItem.congNghe;
  document.getElementById("inputCamSauSpecs").value = currentItem.camSau;
  document.getElementById("inputCamTruocSpecs").value = currentItem.camTruoc;
  document.getElementById("inputChipsetSpecs").value = currentItem.chipset;
  document.getElementById("inputBoNhoSpecs").value = currentItem.boNho;
  document.getElementById("inputPinSpecs").value = currentItem.pin;
  document.getElementById("inputHdhSpecs").value = currentItem.hdh;
  document.getElementById("inputDpgSpecs").value = currentItem.dpg;
  document.getElementById("inputTinhNangSpecs").value = currentItem.tinhNangMh;

  document.getElementById("btnLuuSpecs").innerHTML =
    `<i class="fa fa-save"></i> Cập Nhật`;
  document.getElementById("btnHuySpecs").style.display = "inline-block";
}

// Xóa cấu hình hãng
function xoaHangSpecs(index) {
  if (confirm("Bạn có chắc chắn muốn xóa thông số mẫu của hãng này không?")) {
    let dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
    dsHang.splice(index, 1);
    localStorage.setItem("DanhSachHangSpecs", JSON.stringify(dsHang));
    hienThiDanhSachHangSpecs();
    huySuaHangSpecs();
  }
}

// Làm rỗng các ô điền thông tin form
function clearFormHangSpecs() {
  document.getElementById("editSpecsIndex").value = "-1";
  document.getElementById("formSpecsTitle").innerText =
    "Định Nghĩa Thông Số Hãng";
  document.getElementById("inputTenHangSpecs").value = "";
  document.getElementById("inputKichThuocSpecs").value = "";
  document.getElementById("inputCongNgheSpecs").value = "";
  document.getElementById("inputCamSauSpecs").value = "";
  document.getElementById("inputCamTruocSpecs").value = "";
  document.getElementById("inputChipsetSpecs").value = "";
  document.getElementById("inputBoNhoSpecs").value = "";
  document.getElementById("inputPinSpecs").value = "";
  document.getElementById("inputHdhSpecs").value = "";
  document.getElementById("inputDpgSpecs").value = "";
  document.getElementById("inputTinhNangSpecs").value = "";
}

function huySuaHangSpecs() {
  clearFormHangSpecs();
  document.getElementById("btnLuuSpecs").innerHTML =
    `<i class="fa fa-plus"></i> Lưu Cấu Hình`;
  document.getElementById("btnHuySpecs").style.display = "none";
}

function xemChiTietDonHang(maDonHang) {
  // Tìm đơn hàng
  var u = getListUser();
  var donHangInfo = null;
  var khachInfo = null;

  for (var i = 0; i < u.length; i++) {
    for (var j = 0; j < u[i].donhang.length; j++) {
      if (u[i].donhang[j].ngaymua == maDonHang) {
        donHangInfo = u[i].donhang[j];
        khachInfo = u[i];
        break;
      }
    }
    if (donHangInfo) break;
  }

  if (!donHangInfo) {
    alert("Không tìm thấy đơn hàng!");
    return;
  }

  // Tính tổng tiền + danh sách sản phẩm
  var tongTien = 0;
  var spHtml = "";
  for (var s of donHangInfo.sp) {
    var timsp = timKiemTheoMa(list_products, s.ma);
    var donGia = stringToNum(timsp.price);
    var thanhTien = donGia * s.soluong;
    tongTien += thanhTien;
    spHtml += `
      <tr>
        <td style="padding:10px; border-bottom:1px solid #334155;">
          <img src="${timsp.img}" style="width:50px;height:50px;object-fit:cover;border-radius:4px;">
        </td>
        <td style="padding:10px; border-bottom:1px solid #334155; color:#fff;">${timsp.name}</td>
        <td style="padding:10px; border-bottom:1px solid #334155; color:#fff; text-align:center;">${s.soluong}</td>
        <td style="padding:10px; border-bottom:1px solid #334155; color:#ff9f43; text-align:right;">${numToString(donGia)}</td>
        <td style="padding:10px; border-bottom:1px solid #334155; color:#28c76f; text-align:right;">${numToString(thanhTien)}</td>
      </tr>`;
  }

  var ngayGio = new Date(donHangInfo.ngaymua).toLocaleString();

  // Tạo popup
  var popup = document.getElementById("popupChiTietDonHang");
  if (!popup) {
    popup = document.createElement("div");
    popup.id = "popupChiTietDonHang";
    popup.style.cssText = `
      position:fixed; top:0; left:0; width:100%; height:100%;
      background:rgba(0,0,0,0.7); z-index:99999;
      display:flex; align-items:center; justify-content:center;
    `;
    document.body.appendChild(popup);
  }

  popup.innerHTML = `
    <div style="
      background:#1e293b; border-radius:12px; padding:30px;
      width:700px; max-width:95%; max-height:85vh;
      overflow-y:auto; position:relative; color:#fff;
    ">
      <span onclick="document.getElementById('popupChiTietDonHang').style.display='none'"
        style="position:absolute;top:15px;right:20px;font-size:24px;cursor:pointer;color:#64748b;">&times;</span>

      <h3 style="color:#ff9f43; margin-bottom:20px;">
        <i class="fa fa-file-text-o"></i> Chi Tiết Đơn Hàng
      </h3>

      <!-- Thông tin khách -->
      <div style="background:#0f172a; border-radius:8px; padding:15px; margin-bottom:20px;">
        <h4 style="color:#74b9ff; margin-bottom:10px;">Thông tin khách hàng</h4>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <p>👤 Họ tên: <strong>${khachInfo.ho || ""} ${khachInfo.ten || khachInfo.username}</strong></p>
          <p>📧 Email: <strong>${khachInfo.email || "Chưa có"}</strong></p>
          <p>📱 SĐT: <strong>${khachInfo.dienthoai || "Chưa có"}</strong></p>
          <p>📍 Địa chỉ: <strong>${khachInfo.diachi || "Chưa có"}</strong></p>
        </div>
      </div>

      <!-- Thông tin đơn -->
      <div style="background:#0f172a; border-radius:8px; padding:15px; margin-bottom:20px;">
        <h4 style="color:#74b9ff; margin-bottom:10px;">Thông tin đơn hàng</h4>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <p>🕐 Ngày đặt: <strong>${ngayGio}</strong></p>
          <p>📋 Trạng thái: ${badgeTrangThai(donHangInfo.tinhTrang)}</p>
        </div>
      </div>

      <!-- Danh sách sản phẩm -->
      <h4 style="color:#74b9ff; margin-bottom:10px;">Sản phẩm trong đơn</h4>
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr style="background:#0f172a;">
            <th style="padding:10px; color:#64748b;">Hình</th>
            <th style="padding:10px; color:#64748b;">Tên sản phẩm</th>
            <th style="padding:10px; color:#64748b; text-align:center;">SL</th>
            <th style="padding:10px; color:#64748b; text-align:right;">Đơn giá</th>
            <th style="padding:10px; color:#64748b; text-align:right;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>${spHtml}</tbody>
      </table>

      <!-- Tổng tiền -->
      <div style="text-align:right; margin-top:15px; padding-top:15px; border-top:1px solid #334155;">
        <span style="font-size:18px;">Tổng cộng: </span>
        <strong style="color:#28c76f; font-size:22px;">${numToString(tongTien)}</strong>
      </div>
    </div>
  `;

  popup.style.display = "flex";
}

function xemLichSuMuaHang(username) {
  var u = getListUser();
  var khach = u.find(function (x) {
    return x.username === username;
  });
  if (!khach) return;

  var tongDonHang = khach.donhang.length;
  var tongSanPham = 0;
  var tongTienDaChi = 0;
  var donHuyCnt = 0;
  var donHoanThanh = 0;

  var lichSuHtml = "";

  khach.donhang.forEach(function (dh) {
    var tongTienDon = 0;
    var spHtml = "";

    dh.sp.forEach(function (s) {
      var timsp = timKiemTheoMa(list_products, s.ma);
      if (!timsp) return;
      var donGia = stringToNum(timsp.price);
      var thanhTien = donGia * s.soluong;
      tongTienDon += thanhTien;
      tongSanPham += s.soluong;
      spHtml += `<span style="
        background:#0f172a; padding:4px 8px; border-radius:4px;
        margin:3px; display:inline-block; font-size:12px; color:#cbd5e1;
      ">${timsp.name} x${s.soluong}</span>`;
    });

    if (normalizeStatusText(dh.tinhTrang).includes("huy")) donHuyCnt++;
    else if (normalizeStatusText(dh.tinhTrang).includes("giao")) {
      donHoanThanh++;
      tongTienDaChi += tongTienDon;
    }

    var ngayGio = new Date(dh.ngaymua).toLocaleString();

    lichSuHtml += `
      <div style="
        background:#0f172a; border-radius:8px; padding:15px;
        margin-bottom:10px; border-left:3px solid #475569;
      ">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span style="color:#64748b; font-size:12px;">🕐 ${ngayGio}</span>
          ${badgeTrangThai(dh.tinhTrang)}
        </div>
        <div style="margin-bottom:8px;">${spHtml}</div>
        <div style="text-align:right;">
          Tổng: <strong style="color:#ff9f43;">${numToString(tongTienDon)}</strong>
        </div>
      </div>`;
  });

  if (lichSuHtml === "") {
    lichSuHtml = `<p style="color:#64748b; text-align:center; padding:20px;">
      Khách hàng chưa có đơn hàng nào.
    </p>`;
  }

  // Tạo popup
  var popup = document.getElementById("popupLichSu");
  if (!popup) {
    popup = document.createElement("div");
    popup.id = "popupLichSu";
    popup.style.cssText = `
      position:fixed; top:0; left:0; width:100%; height:100%;
      background:rgba(0,0,0,0.7); z-index:99999;
      display:flex; align-items:center; justify-content:center;
    `;
    document.body.appendChild(popup);
  }

  popup.innerHTML = `
    <div style="
      background:#1e293b; border-radius:12px; padding:30px;
      width:650px; max-width:95%; max-height:85vh;
      overflow-y:auto; position:relative; color:#fff;
    ">
      <span onclick="document.getElementById('popupLichSu').style.display='none'"
        style="position:absolute;top:15px;right:20px;font-size:24px;cursor:pointer;color:#64748b;">&times;</span>

      <h3 style="color:#a29bfe; margin-bottom:5px;">
        <i class="fa fa-history"></i> Lịch Sử Mua Hàng
      </h3>
      <p style="color:#64748b; margin-bottom:20px;">
        Khách hàng: <strong style="color:#fff;">${khach.ho || ""} ${khach.ten || username}</strong>
        — @${username}
      </p>

      <!-- Thống kê nhanh -->
      <div style="
        display:grid; grid-template-columns:repeat(4,1fr);
        gap:10px; margin-bottom:20px;
      ">
        <div style="background:#0f172a; border-radius:8px; padding:12px; text-align:center;">
          <p style="color:#64748b; font-size:12px; margin-bottom:5px;">Tổng đơn</p>
          <strong style="font-size:22px; color:#74b9ff;">${tongDonHang}</strong>
        </div>
        <div style="background:#0f172a; border-radius:8px; padding:12px; text-align:center;">
          <p style="color:#64748b; font-size:12px; margin-bottom:5px;">Hoàn thành</p>
          <strong style="font-size:22px; color:#28c76f;">${donHoanThanh}</strong>
        </div>
        <div style="background:#0f172a; border-radius:8px; padding:12px; text-align:center;">
          <p style="color:#64748b; font-size:12px; margin-bottom:5px;">Đã hủy</p>
          <strong style="font-size:22px; color:#ea5455;">${donHuyCnt}</strong>
        </div>
        <div style="background:#0f172a; border-radius:8px; padding:12px; text-align:center;">
          <p style="color:#64748b; font-size:12px; margin-bottom:5px;">SP đã mua</p>
          <strong style="font-size:22px; color:#ff9f43;">${tongSanPham}</strong>
        </div>
      </div>

      <!-- Lịch sử đơn hàng -->
      <h4 style="color:#74b9ff; margin-bottom:10px;">Chi tiết từng đơn</h4>
      ${lichSuHtml}
    </div>
  `;

  popup.style.display = "flex";
}
function xuatExcelDonHang() {
  var u = getListUser();

  var rows = [];
  rows.push([
    "STT",
    "Mã đơn hàng",
    "Họ tên khách",
    "Username",
    "Email",
    "SĐT",
    "Địa chỉ",
    "Sản phẩm",
    "Số lượng",
    "Tổng tiền",
    "Ngày đặt",
    "Trạng thái",
  ]);

  var stt = 1;
  for (var i = 0; i < u.length; i++) {
    for (var j = 0; j < u[i].donhang.length; j++) {
      var dh = u[i].donhang[j];
      var tenSp = [];
      var soLuong = [];
      var tongTien = 0;

      for (var s of dh.sp) {
        var timsp = timKiemTheoMa(list_products, s.ma);
        if (!timsp) continue;
        tenSp.push(timsp.name);
        soLuong.push(s.soluong);
        tongTien += stringToNum(timsp.price) * s.soluong;
      }

      rows.push([
        stt++,
        dh.ngaymua,
        (u[i].ho || "") + " " + (u[i].ten || u[i].username),
        u[i].username,
        u[i].email || "",
        u[i].dienthoai || "",
        u[i].diachi || "",
        tenSp.join(" | "),
        soLuong.join(" | "),
        numToString(tongTien),
        new Date(dh.ngaymua).toLocaleString(),
        dh.tinhTrang,
      ]);
    }
  }

  // Xuất CSV
  var csvContent = rows
    .map(function (row) {
      return row
        .map(function (cell) {
          return '"' + String(cell).replace(/"/g, '""') + '"';
        })
        .join(",");
    })
    .join("\n");

  var BOM = "\uFEFF";
  var blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  var url = URL.createObjectURL(blob);

  var a = document.createElement("a");
  a.href = url;
  a.download =
    "DonHang_" +
    new Date().toLocaleDateString("vi-VN").replace(/\//g, "-") +
    ".csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  alert("Xuất CSV thành công!");
}

function inHoaDon(maDonHang) {
  var u = getListUser();
  var donHangInfo = null;
  var khachInfo = null;

  for (var i = 0; i < u.length; i++) {
    for (var j = 0; j < u[i].donhang.length; j++) {
      if (u[i].donhang[j].ngaymua == maDonHang) {
        donHangInfo = u[i].donhang[j];
        khachInfo = u[i];
        break;
      }
    }
    if (donHangInfo) break;
  }

  if (!donHangInfo) {
    alert("Không tìm thấy đơn hàng!");
    return;
  }

  var tongTien = 0;
  var spRows = "";
  var stt = 1;

  for (var s of donHangInfo.sp) {
    var timsp = timKiemTheoMa(list_products, s.ma);
    if (!timsp) continue;
    var donGia = stringToNum(timsp.price);
    var thanhTien = donGia * s.soluong;
    tongTien += thanhTien;

    spRows += `
      <tr>
        <td style="padding:10px; border:1px solid #ddd; text-align:center;">${stt++}</td>
        <td style="padding:10px; border:1px solid #ddd;">${timsp.name}</td>
        <td style="padding:10px; border:1px solid #ddd; text-align:center;">${s.soluong}</td>
        <td style="padding:10px; border:1px solid #ddd; text-align:right;">${numToString(donGia)}</td>
        <td style="padding:10px; border:1px solid #ddd; text-align:right; color:#e74c3c; font-weight:bold;">${numToString(thanhTien)}</td>
      </tr>`;
  }

  var ngayGio = new Date(donHangInfo.ngaymua).toLocaleString();
  var maDon = new Date(donHangInfo.ngaymua).getTime();

  // Tạo cửa sổ in
  var win = window.open("", "_blank", "width=800,height=900");
  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Hóa Đơn #${maDon}</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family: Arial, sans-serif; padding: 40px; color: #333; }

        .header { display:flex; justify-content:space-between; margin-bottom:30px; }
        .shop-info h1 { color:#e74c3c; font-size:24px; }
        .shop-info p { color:#666; font-size:13px; margin-top:4px; }
        .hoadon-info { text-align:right; }
        .hoadon-info h2 { color:#333; font-size:20px; }
        .hoadon-info p { color:#666; font-size:13px; margin-top:4px; }

        .divider { border:none; border-top:2px solid #e74c3c; margin:20px 0; }

        .info-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:25px; }
        .info-box { background:#f8f9fa; padding:15px; border-radius:8px; }
        .info-box h3 { color:#e74c3c; font-size:13px; margin-bottom:10px; text-transform:uppercase; }
        .info-box p { font-size:13px; margin-bottom:5px; color:#555; }
        .info-box strong { color:#333; }

        table { width:100%; border-collapse:collapse; margin-bottom:20px; }
        thead tr { background:#e74c3c; color:#fff; }
        thead th { padding:12px 10px; text-align:left; font-size:13px; }
        tbody tr:nth-child(even) { background:#f8f9fa; }
        tbody tr:hover { background:#fff3f3; }

        .tong-tien { text-align:right; margin-bottom:30px; }
        .tong-tien table { width:300px; margin-left:auto; }
        .tong-tien td { padding:8px 10px; font-size:14px; border:1px solid #ddd; }
        .tong-tien .final { background:#e74c3c; color:#fff; font-size:16px; font-weight:bold; }

        .footer { text-align:center; color:#999; font-size:12px; margin-top:30px; padding-top:20px; border-top:1px solid #ddd; }

        .trang-thai { 
          display:inline-block; padding:4px 12px; border-radius:20px; 
          font-size:12px; font-weight:bold;
          background: ${
            donHangInfo.tinhTrang.includes("chờ")
              ? "#ff9f43"
              : donHangInfo.tinhTrang.includes("giao")
                ? "#28c76f"
                : "#ea5455"
          };
          color: white;
        }

        @media print {
          body { padding: 20px; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>

      <!-- Header -->
      <div class="header">
        <div class="shop-info">
          <h1>📱 SmartPhone Store</h1>
          <p>Chuyên điện thoại chính hãng</p>
          <p>📍 Địa chỉ: 123 Đường ABC, TP.HCM</p>
          <p>📞 Hotline: 1800-xxxx</p>
        </div>
        <div class="hoadon-info">
          <h2>HÓA ĐƠN BÁN HÀNG</h2>
          <p>Mã đơn: <strong>#${maDon}</strong></p>
          <p>Ngày: <strong>${ngayGio}</strong></p>
          <p>Trạng thái: <span class="trang-thai">${donHangInfo.tinhTrang}</span></p>
        </div>
      </div>

      <hr class="divider">

      <!-- Thông tin -->
      <div class="info-grid">
        <div class="info-box">
          <h3>👤 Thông tin khách hàng</h3>
          <p>Họ tên: <strong>${khachInfo.ho || ""} ${khachInfo.ten || khachInfo.username}</strong></p>
          <p>Tài khoản: <strong>@${khachInfo.username}</strong></p>
          <p>Email: <strong>${khachInfo.email || "Chưa có"}</strong></p>
          <p>SĐT: <strong>${khachInfo.dienthoai || "Chưa có"}</strong></p>
        </div>
        <div class="info-box">
          <h3>📍 Địa chỉ giao hàng</h3>
          <p>${khachInfo.diachi || "Chưa cập nhật địa chỉ"}</p>
        </div>
      </div>

      <!-- Bảng sản phẩm -->
      <table>
        <thead>
          <tr>
            <th style="width:5%">STT</th>
            <th style="width:45%">Tên sản phẩm</th>
            <th style="width:10%; text-align:center;">SL</th>
            <th style="width:20%; text-align:right;">Đơn giá</th>
            <th style="width:20%; text-align:right;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>${spRows}</tbody>
      </table>

      <!-- Tổng tiền -->
      <div class="tong-tien">
        <table>
          <tr>
            <td>Tạm tính:</td>
            <td style="text-align:right;">${numToString(tongTien)}</td>
          </tr>
          <tr>
            <td>Phí vận chuyển:</td>
            <td style="text-align:right;">Miễn phí</td>
          </tr>
          <tr class="final">
            <td>TỔNG CỘNG:</td>
            <td style="text-align:right;">${numToString(tongTien)}</td>
          </tr>
        </table>
      </div>

      <!-- Nút in -->
      <div style="text-align:center; margin-bottom:20px;" class="no-print">
        <button onclick="window.print()" style="
          padding:12px 30px; background:#e74c3c; color:#fff;
          border:none; border-radius:6px; font-size:16px;
          cursor:pointer; margin-right:10px;
        ">🖨️ In hóa đơn</button>
        <button onclick="window.close()" style="
          padding:12px 30px; background:#95a5a6; color:#fff;
          border:none; border-radius:6px; font-size:16px; cursor:pointer;
        ">✕ Đóng</button>
      </div>

      <!-- Footer -->
      <div class="footer">
        <p>Cảm ơn quý khách đã mua hàng tại SmartPhone Store!</p>
        <p>Mọi thắc mắc xin liên hệ hotline: 0978632743</p>
      </div>

    </body>
    </html>
  `);
  win.document.close();
}

// ==================== SUB TAB ====================
function moSubTab(idTab, btn) {
  // Ẩn tất cả sub tab
  document.getElementById("subSanPham").style.display = "none";
  document.getElementById("subBaoHanh").style.display = "none";
  document.getElementById("subDoiTra").style.display = "none";
  document.getElementById("subNhaCungCap").style.display = "none";

  // Hiện tab được chọn
  document.getElementById(idTab).style.display = "block";

  // Đổi màu nút
  var btns = document.querySelectorAll(".sub-tab-btn");
  btns.forEach(function (b) {
    b.style.background = "#2e3b52";
  });
  btn.style.background = "#ff9f43";

  // Load dữ liệu tương ứng
  if (idTab === "subBaoHanh") {
    capNhatSelectSanPham("bh_masp");
    hienThiBaoHanh();
  }
  if (idTab === "subDoiTra") {
    capNhatSelectSanPham("dt_masp");
    hienThiDoiTra();
  }
  if (idTab === "subNhaCungCap") {
    capNhatSelectHangNcc();
    hienThiNhaCungCap();
  }
}

// Điền danh sách sản phẩm vào select
function capNhatSelectSanPham(idSelect) {
  var sel = document.getElementById(idSelect);
  if (!sel) return;
  var s = `<option value="">-- Chọn sản phẩm --</option>`;
  list_products.forEach(function (p) {
    s += `<option value="${p.masp}">${p.name}</option>`;
  });
  sel.innerHTML = s;
}

// Điền danh sách hãng vào select nhà cung cấp
function capNhatSelectHangNcc() {
  var sel = document.getElementById("ncc_hang");
  if (!sel) return;
  var dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  var s = `<option value="">-- Chọn hãng --</option>`;
  dsHang.forEach(function (h) {
    s += `<option value="${h.tenHang}">${h.tenHang}</option>`;
  });
  sel.innerHTML = s;
}

// ==================== BẢO HÀNH ====================
function getListBaoHanh() {
  return JSON.parse(localStorage.getItem("listBaoHanh")) || [];
}
function setListBaoHanh(l) {
  localStorage.setItem("listBaoHanh", JSON.stringify(l));
}

function luuBaoHanh() {
  var masp = document.getElementById("bh_masp").value;
  var thoigian = document.getElementById("bh_thoigian").value;
  var donvi = document.getElementById("bh_donvi").value;
  var dieukien = document.getElementById("bh_dieukien").value;
  var ghichu = document.getElementById("bh_ghichu").value;
  var editIndex = parseInt(document.getElementById("editBaoHanhIndex").value);

  if (!masp) {
    alert("Vui lòng chọn sản phẩm!");
    return;
  }
  if (!thoigian) {
    alert("Vui lòng nhập thời gian bảo hành!");
    return;
  }

  var sp = timKiemTheoMa(list_products, masp);
  var data = {
    masp: masp,
    tensp: sp ? sp.name : masp,
    thoigian: thoigian,
    donvi: donvi,
    dieukien: dieukien,
    ghichu: ghichu,
  };

  var list = getListBaoHanh();
  if (editIndex === -1) {
    list.push(data);
    alert("Thêm bảo hành thành công!");
  } else {
    list[editIndex] = data;
    alert("Cập nhật bảo hành thành công!");
  }

  setListBaoHanh(list);
  huyBaoHanh();
  hienThiBaoHanh();
}

function hienThiBaoHanh() {
  var list = getListBaoHanh();
  var tc = document.getElementById("tableBaoHanh");
  if (!tc) return;

  if (list.length === 0) {
    tc.innerHTML = `<p style="color:#64748b; text-align:center; padding:20px;">Chưa có chính sách bảo hành nào.</p>`;
    return;
  }

  var html = `<table style="width:100%; border-collapse:collapse; color:#fff;">
    <thead>
      <tr style="background:#0f172a;">
        <th style="padding:10px;">STT</th>
        <th style="padding:10px;">Sản phẩm</th>
        <th style="padding:10px; text-align:center;">Thời gian</th>
        <th style="padding:10px;">Điều kiện</th>
        <th style="padding:10px; text-align:center;">Hành động</th>
      </tr>
    </thead><tbody>`;

  list.forEach(function (item, index) {
    html += `<tr style="border-bottom:1px solid #334155;">
      <td style="padding:10px; text-align:center;">${index + 1}</td>
      <td style="padding:10px; color:#ff9f43; font-weight:bold;">${item.tensp}</td>
      <td style="padding:10px; text-align:center;">
        <span style="background:#28c76f; color:#fff; padding:4px 10px; border-radius:20px; font-size:13px;">
          ${item.thoigian} ${item.donvi}
        </span>
      </td>
      <td style="padding:10px; font-size:13px; color:#cbd5e1;">${item.dieukien || "Không có"}</td>
      <td style="padding:10px; text-align:center;">
        <i class="fa fa-pencil" onclick="suaBaoHanh(${index})" style="color:#ff9f43; cursor:pointer; margin-right:10px;"></i>
        <i class="fa fa-trash" onclick="xoaBaoHanh(${index})" style="color:#ea5455; cursor:pointer;"></i>
      </td>
    </tr>`;
  });

  html += `</tbody></table>`;
  tc.innerHTML = html;
}

function suaBaoHanh(index) {
  var list = getListBaoHanh();
  var item = list[index];
  document.getElementById("editBaoHanhIndex").value = index;
  document.getElementById("bh_masp").value = item.masp;
  document.getElementById("bh_thoigian").value = item.thoigian;
  document.getElementById("bh_donvi").value = item.donvi;
  document.getElementById("bh_dieukien").value = item.dieukien;
  document.getElementById("bh_ghichu").value = item.ghichu;
  document.getElementById("formBaoHanhTitle").innerText =
    "Sửa Bảo Hành: " + item.tensp;
  document.getElementById("btnHuyBaoHanh").style.display = "inline-block";
}

function xoaBaoHanh(index) {
  if (confirm("Xóa chính sách bảo hành này?")) {
    var list = getListBaoHanh();
    list.splice(index, 1);
    setListBaoHanh(list);
    hienThiBaoHanh();
  }
}

function huyBaoHanh() {
  document.getElementById("editBaoHanhIndex").value = "-1";
  document.getElementById("bh_masp").value = "";
  document.getElementById("bh_thoigian").value = "";
  document.getElementById("bh_dieukien").value = "";
  document.getElementById("bh_ghichu").value = "";
  document.getElementById("formBaoHanhTitle").innerText =
    "Thêm Chính Sách Bảo Hành";
  document.getElementById("btnHuyBaoHanh").style.display = "none";
}

// ==================== 1 ĐỔI 1 ====================
function getListDoiTra() {
  return JSON.parse(localStorage.getItem("listDoiTra")) || [];
}
function setListDoiTra(l) {
  localStorage.setItem("listDoiTra", JSON.stringify(l));
}

function luuDoiTra() {
  var masp = document.getElementById("dt_masp").value;
  var thoihan = document.getElementById("dt_thoihan").value;
  var phamvi = document.getElementById("dt_phamvi").value;
  var dieukien = document.getElementById("dt_dieukien").value;
  var editIndex = parseInt(document.getElementById("editDoiTraIndex").value);

  if (!masp) {
    alert("Vui lòng chọn sản phẩm!");
    return;
  }
  if (!thoihan) {
    alert("Vui lòng nhập thời hạn đổi!");
    return;
  }

  var sp = timKiemTheoMa(list_products, masp);
  var data = {
    masp: masp,
    tensp: sp ? sp.name : masp,
    thoihan: thoihan,
    phamvi: phamvi,
    dieukien: dieukien,
  };

  var list = getListDoiTra();
  if (editIndex === -1) {
    list.push(data);
    alert("Thêm chính sách 1 đổi 1 thành công!");
  } else {
    list[editIndex] = data;
    alert("Cập nhật thành công!");
  }

  setListDoiTra(list);
  huyDoiTra();
  hienThiDoiTra();
}

function hienThiDoiTra() {
  var list = getListDoiTra();
  var tc = document.getElementById("tableDoiTra");
  if (!tc) return;

  if (list.length === 0) {
    tc.innerHTML = `<p style="color:#64748b; text-align:center; padding:20px;">Chưa có chính sách đổi trả nào.</p>`;
    return;
  }

  var html = `<table style="width:100%; border-collapse:collapse; color:#fff;">
    <thead>
      <tr style="background:#0f172a;">
        <th style="padding:10px;">STT</th>
        <th style="padding:10px;">Sản phẩm</th>
        <th style="padding:10px; text-align:center;">Thời hạn</th>
        <th style="padding:10px;">Phạm vi</th>
        <th style="padding:10px;">Điều kiện</th>
        <th style="padding:10px; text-align:center;">Hành động</th>
      </tr>
    </thead><tbody>`;

  list.forEach(function (item, index) {
    html += `<tr style="border-bottom:1px solid #334155;">
      <td style="padding:10px; text-align:center;">${index + 1}</td>
      <td style="padding:10px; color:#ff9f43; font-weight:bold;">${item.tensp}</td>
      <td style="padding:10px; text-align:center;">
        <span style="background:#74b9ff; color:#fff; padding:4px 10px; border-radius:20px; font-size:13px;">
          ${item.thoihan} ngày
        </span>
      </td>
      <td style="padding:10px; font-size:13px; color:#cbd5e1;">${item.phamvi}</td>
      <td style="padding:10px; font-size:13px; color:#cbd5e1;">${item.dieukien || "Không có"}</td>
      <td style="padding:10px; text-align:center;">
        <i class="fa fa-pencil" onclick="suaDoiTra(${index})" style="color:#ff9f43; cursor:pointer; margin-right:10px;"></i>
        <i class="fa fa-trash" onclick="xoaDoiTra(${index})" style="color:#ea5455; cursor:pointer;"></i>
      </td>
    </tr>`;
  });

  html += `</tbody></table>`;
  tc.innerHTML = html;
}

function suaDoiTra(index) {
  var list = getListDoiTra();
  var item = list[index];
  document.getElementById("editDoiTraIndex").value = index;
  document.getElementById("dt_masp").value = item.masp;
  document.getElementById("dt_thoihan").value = item.thoihan;
  document.getElementById("dt_phamvi").value = item.phamvi;
  document.getElementById("dt_dieukien").value = item.dieukien;
  document.getElementById("btnHuyDoiTra").style.display = "inline-block";
}

function xoaDoiTra(index) {
  if (confirm("Xóa chính sách 1 đổi 1 này?")) {
    var list = getListDoiTra();
    list.splice(index, 1);
    setListDoiTra(list);
    hienThiDoiTra();
  }
}

function huyDoiTra() {
  document.getElementById("editDoiTraIndex").value = "-1";
  document.getElementById("dt_masp").value = "";
  document.getElementById("dt_thoihan").value = "";
  document.getElementById("dt_dieukien").value = "";
  document.getElementById("btnHuyDoiTra").style.display = "none";
}

// ==================== NHÀ CUNG CẤP ====================
function getListNhaCungCap() {
  return JSON.parse(localStorage.getItem("listNhaCungCap")) || [];
}
function setListNhaCungCap(l) {
  localStorage.setItem("listNhaCungCap", JSON.stringify(l));
}

function luuNhaCungCap() {
  var ten = document.getElementById("ncc_ten").value.trim();
  var sdt = document.getElementById("ncc_sdt").value.trim();
  var email = document.getElementById("ncc_email").value.trim();
  var diachi = document.getElementById("ncc_diachi").value.trim();
  var hang = document.getElementById("ncc_hang").value;
  var gioihan = document.getElementById("ncc_gioihan").value;
  var editIndex = parseInt(document.getElementById("editNccIndex").value);

  if (!ten) {
    alert("Vui lòng nhập tên nhà cung cấp!");
    return;
  }
  if (!hang) {
    alert("Vui lòng chọn hãng!");
    return;
  }

  // Kiểm tra giới hạn sản phẩm
  if (gioihan) {
    var soSpHienTai = list_products.filter(function (p) {
      return p.company === hang;
    }).length;

    if (soSpHienTai >= parseInt(gioihan)) {
      alert(
        `⚠️ Hãng ${hang} đã có ${soSpHienTai} sản phẩm, đạt giới hạn ${gioihan}!`,
      );
    }
  }

  var data = {
    ten: ten,
    sdt: sdt,
    email: email,
    diachi: diachi,
    hang: hang,
    gioihan: gioihan,
  };

  var list = getListNhaCungCap();
  if (editIndex === -1) {
    list.push(data);
    alert("Thêm nhà cung cấp thành công!");
  } else {
    list[editIndex] = data;
    alert("Cập nhật thành công!");
  }

  setListNhaCungCap(list);
  huyNcc();
  hienThiNhaCungCap();
}

function hienThiNhaCungCap() {
  var list = getListNhaCungCap();
  var tc = document.getElementById("tableNhaCungCap");
  if (!tc) return;

  if (list.length === 0) {
    tc.innerHTML = `<p style="color:#64748b; text-align:center; padding:20px;">Chưa có nhà cung cấp nào.</p>`;
    return;
  }

  var html = `<table style="width:100%; border-collapse:collapse; color:#fff;">
    <thead>
      <tr style="background:#0f172a;">
        <th style="padding:10px;">STT</th>
        <th style="padding:10px;">Tên NCC</th>
        <th style="padding:10px;">Hãng</th>
        <th style="padding:10px; text-align:center;">SP hiện có</th>
        <th style="padding:10px; text-align:center;">Giới hạn</th>
        <th style="padding:10px; text-align:center;">Hành động</th>
      </tr>
    </thead><tbody>`;

  list.forEach(function (item, index) {
    var soSp = list_products.filter(function (p) {
      return p.company === item.hang;
    }).length;

    var percent = item.gioihan ? Math.round((soSp / item.gioihan) * 100) : 0;
    var mauProgress =
      percent >= 100 ? "#ea5455" : percent >= 70 ? "#ff9f43" : "#28c76f";

    html += `<tr style="border-bottom:1px solid #334155;">
      <td style="padding:10px; text-align:center;">${index + 1}</td>
      <td style="padding:10px;">
        <strong style="color:#fff;">${item.ten}</strong><br>
        <small style="color:#64748b;">📞 ${item.sdt || "N/A"} | ✉️ ${item.email || "N/A"}</small>
      </td>
      <td style="padding:10px; color:#ff9f43; font-weight:bold;">${item.hang}</td>
      <td style="padding:10px; text-align:center;">
        <strong style="color:#74b9ff;">${soSp}</strong>
      </td>
      <td style="padding:10px; text-align:center;">
        ${
          item.gioihan
            ? `
          <div style="background:#0f172a; border-radius:10px; height:8px; margin-bottom:4px;">
            <div style="background:${mauProgress}; width:${Math.min(percent, 100)}%; height:8px; border-radius:10px;"></div>
          </div>
          <small style="color:${mauProgress};">${soSp}/${item.gioihan}</small>
        `
            : '<span style="color:#64748b;">Không giới hạn</span>'
        }
      </td>
      <td style="padding:10px; text-align:center;">
        <i class="fa fa-pencil" onclick="suaNhaCungCap(${index})" style="color:#ff9f43; cursor:pointer; margin-right:10px;"></i>
        <i class="fa fa-trash" onclick="xoaNhaCungCap(${index})" style="color:#ea5455; cursor:pointer;"></i>
      </td>
    </tr>`;
  });

  html += `</tbody></table>`;
  tc.innerHTML = html;
}

function suaNhaCungCap(index) {
  var list = getListNhaCungCap();
  var item = list[index];
  document.getElementById("editNccIndex").value = index;
  document.getElementById("ncc_ten").value = item.ten;
  document.getElementById("ncc_sdt").value = item.sdt;
  document.getElementById("ncc_email").value = item.email;
  document.getElementById("ncc_diachi").value = item.diachi;
  document.getElementById("ncc_hang").value = item.hang;
  document.getElementById("ncc_gioihan").value = item.gioihan;
  document.getElementById("btnHuyNcc").style.display = "inline-block";
}

function xoaNhaCungCap(index) {
  if (confirm("Xóa nhà cung cấp này?")) {
    var list = getListNhaCungCap();
    list.splice(index, 1);
    setListNhaCungCap(list);
    hienThiNhaCungCap();
  }
}

function huyNcc() {
  document.getElementById("editNccIndex").value = "-1";
  document.getElementById("ncc_ten").value = "";
  document.getElementById("ncc_sdt").value = "";
  document.getElementById("ncc_email").value = "";
  document.getElementById("ncc_diachi").value = "";
  document.getElementById("ncc_hang").value = "";
  document.getElementById("ncc_gioihan").value = "";
  document.getElementById("btnHuyNcc").style.display = "none";
}

// Điền danh sách hãng vào filter
function capNhatFilterHang() {
  var sel = document.getElementById("filterHang");
  if (!sel) return;
  var danhSachHang = [...new Set(list_products.map((p) => p.company))].sort();
  var s = '<option value="">-- Tất cả hãng --</option>';
  danhSachHang.forEach(function (h) {
    s += '<option value="' + h + '">' + h + "</option>";
  });
  sel.innerHTML = s;
}

// Tìm kiếm nâng cao
function timKiemSanPham_Advanced() {
  var kieuTim = document.querySelector('select[name="kieuTimSanPham"]').value;
  var text = document
    .getElementById("inputTimSanPham")
    .value.toLowerCase()
    .trim();
  var hang = document.getElementById("filterHang").value;

  // Hiện/ẩn nút xóa
  document.getElementById("btnXoaTimKiem").style.display = text
    ? "block"
    : "none";

  var listTr = document
    .querySelector(".sanpham .table-content")
    .querySelectorAll("tr");
  var vitri = { ma: 1, ten: 2 };

  var demKetQua = 0;
  listTr.forEach(function (tr) {
    var tds = tr.getElementsByTagName("td");
    if (!tds.length) return;

    var tdTimKiem = tds[vitri[kieuTim]].innerText.toLowerCase();
    var tenHang = tds[2].innerText.toLowerCase(); // cột tên chứa tên sp

    // Lấy hãng từ list_products theo mã
    var ma = tds[1].innerText.trim();
    var sp = timKiemTheoMa(list_products, ma);
    var hangSp = sp ? sp.company : "";

    var khopText = text === "" || tdTimKiem.indexOf(text) >= 0;
    var khopHang = hang === "" || hangSp === hang;

    if (khopText && khopHang) {
      tr.style.display = "";
      demKetQua++;
    } else {
      tr.style.display = "none";
    }
  });

  // Hiển thị số kết quả
  capNhatSoKetQua(demKetQua);
}

function capNhatSoKetQua(so) {
  var el = document.getElementById("soKetQuaTimKiem");
  if (!el) return;
  el.innerHTML =
    so > 0
      ? '<span style="color:#28c76f;">Tìm thấy ' + so + " sản phẩm</span>"
      : '<span style="color:#ea5455;">Không tìm thấy sản phẩm nào</span>';
}

function xoaTimKiem() {
  document.getElementById("inputTimSanPham").value = "";
  document.getElementById("btnXoaTimKiem").style.display = "none";
  timKiemSanPham_Advanced();
}

function resetTimKiem() {
  document.getElementById("inputTimSanPham").value = "";
  document.getElementById("filterHang").value = "";
  document.querySelector('select[name="kieuTimSanPham"]').value = "ten";
  document.getElementById("btnXoaTimKiem").style.display = "none";
  var listTr = document
    .querySelector(".sanpham .table-content")
    .querySelectorAll("tr");
  listTr.forEach(function (tr) {
    tr.style.display = "";
  });
  capNhatSoKetQua(listTr.length);
}
