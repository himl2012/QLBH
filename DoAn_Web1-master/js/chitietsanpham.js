var nameProduct, maProduct, sanPhamHienTai;

window.onload = function () {
  khoiTao();

  var tags = ["Samsung", "iPhone", "Huawei", "Oppo", "Mobi"];
  for (var t of tags) addTags(t, "index.html?search=" + t, true);

  phanTich_URL_chiTietSanPham();

  autocomplete(document.getElementById("search-box"), list_products);

  sanPhamHienTai && suggestion();
};

function khongTimThaySanPham() {
  document.getElementById("productNotFound").style.display = "block";
  document.getElementsByClassName("chitietSanpham")[0].style.display = "none";
}

function phanTich_URL_chiTietSanPham() {
  nameProduct = window.location.href.split("?")[1];
  if (!nameProduct) return khongTimThaySanPham();

  nameProduct = nameProduct.split("-").join(" ");

  for (var p of list_products) {
    if (nameProduct == p.name) {
      maProduct = p.masp;
      break;
    }
  }

  sanPhamHienTai = timKiemTheoMa(list_products, maProduct);
  if (!sanPhamHienTai) return khongTimThaySanPham();

  var divChiTiet = document.getElementsByClassName("chitietSanpham")[0];

  document.title = nameProduct + " - Thế giới điện thoại";

  var h1 = divChiTiet.getElementsByTagName("h1")[0];
  h1.innerHTML += nameProduct;

  // Cập nhật sao
  var rating = "";
  if (sanPhamHienTai.rateCount > 0) {
    for (var i = 1; i <= 5; i++) {
      if (i <= sanPhamHienTai.star) {
        rating += `<i class="fa fa-star"></i>`;
      } else {
        rating += `<i class="fa fa-star-o"></i>`;
      }
    }
    rating += `<span> ` + sanPhamHienTai.rateCount + ` đánh giá</span>`;
  }
  divChiTiet.getElementsByClassName("rating")[0].innerHTML += rating;

  // Cập nhật giá
  var price = divChiTiet.getElementsByClassName("area_price")[0];
  if (sanPhamHienTai.promo.name != "giareonline") {
    price.innerHTML = `<strong>` + sanPhamHienTai.price + `₫</strong>`;
    price.innerHTML += new Promo(
      sanPhamHienTai.promo.name,
      sanPhamHienTai.promo.value,
    ).toWeb();
  } else {
    price.innerHTML =
      `<strong>` +
      sanPhamHienTai.promo.value +
      `&#8363;</strong>
                           <span>` +
      sanPhamHienTai.price +
      `&#8363;</span>`;
  }

  // Cập nhật chi tiết khuyến mãi
  document.getElementById("detailPromo").innerHTML =
    getDetailPromo(sanPhamHienTai);

  // ============ THÔNG SỐ KỸ THUẬT ============
  // Ưu tiên đọc từ DanhSachHangSpecs (do admin nhập), nếu không có thì dùng data cũ
  var info = document.getElementsByClassName("info")[0];
  var dsHang = JSON.parse(localStorage.getItem("DanhSachHangSpecs")) || [];
  var specsMatch = dsHang.find(function (h) {
    return (
      h.tenHang === sanPhamHienTai.company &&
      h.tenModel &&
      sanPhamHienTai.name.toLowerCase().includes(h.tenModel.toLowerCase())
    );
  });

  var s = "";
  if (specsMatch) {
    // Dùng thông số từ DanhSachHangSpecs
    if (specsMatch.kichThuoc)
      s += addThongSo(
        "Màn hình",
        specsMatch.kichThuoc +
          (specsMatch.congNghe ? ", " + specsMatch.congNghe : ""),
      );
    if (specsMatch.hdh) s += addThongSo("Hệ điều hành", specsMatch.hdh);
    if (specsMatch.camSau) s += addThongSo("Camara sau", specsMatch.camSau);
    if (specsMatch.camTruoc)
      s += addThongSo("Camara trước", specsMatch.camTruoc);
    if (specsMatch.chipset) s += addThongSo("CPU", specsMatch.chipset);
    if (specsMatch.boNho) s += addThongSo("Bộ nhớ trong", specsMatch.boNho);
    if (specsMatch.pin) s += addThongSo("Dung lượng pin", specsMatch.pin);
    if (specsMatch.dpg) s += addThongSo("Độ phân giải", specsMatch.dpg);
    if (specsMatch.tinhNangMh)
      s += addThongSo("Tính năng MH", specsMatch.tinhNangMh);
  } else {
    // Fallback: dùng data cũ trong list_products
    s += addThongSo("Màn hình", sanPhamHienTai.detail.screen);
    s += addThongSo("Hệ điều hành", sanPhamHienTai.detail.os);
    s += addThongSo("Camara sau", sanPhamHienTai.detail.camara);
    s += addThongSo("Camara trước", sanPhamHienTai.detail.camaraFront);
    s += addThongSo("CPU", sanPhamHienTai.detail.cpu);
    s += addThongSo("RAM", sanPhamHienTai.detail.ram);
    s += addThongSo("Bộ nhớ trong", sanPhamHienTai.detail.rom);
    s += addThongSo("Thẻ nhớ", sanPhamHienTai.detail.microUSB);
    s += addThongSo("Dung lượng pin", sanPhamHienTai.detail.battery);
  }
  info.innerHTML = s;

  // ============ BẢO HÀNH ============
  var listBaoHanh = JSON.parse(localStorage.getItem("listBaoHanh")) || [];
  var baoHanh = listBaoHanh.find(function (bh) {
    return bh.masp === maProduct;
  });

  var pBaoHanh = divChiTiet.querySelector(".policy .baohanh-text");
  if (pBaoHanh) {
    if (baoHanh) {
      pBaoHanh.innerHTML =
        "Bảo hành chính hãng <strong>" +
        baoHanh.thoigian +
        " " +
        baoHanh.donvi +
        "</strong>." +
        (baoHanh.dieukien
          ? '<br><small style="color:#888;">' + baoHanh.dieukien + "</small>"
          : "");
    } else {
      pBaoHanh.innerHTML = "Bảo hành chính hãng 12 tháng.";
    }
  }

  // ============ 1 ĐỔI 1 ============
  var listDoiTra = JSON.parse(localStorage.getItem("listDoiTra")) || [];
  var doiTra = listDoiTra.find(function (dt) {
    return dt.masp === maProduct;
  });

  var pDoiTra = divChiTiet.querySelector(".policy .doitra-text");
  if (pDoiTra) {
    if (doiTra) {
      pDoiTra.innerHTML =
        "1 đổi 1 trong <strong>" +
        doiTra.thoihan +
        " ngày</strong>" +
        (doiTra.phamvi ? " (" + doiTra.phamvi + ")" : "") +
        (doiTra.dieukien
          ? '.<br><small style="color:#888;">' + doiTra.dieukien + "</small>"
          : ".");
    } else {
      pDoiTra.innerHTML =
        "1 đổi 1 trong 1 tháng nếu lỗi, đổi sản phẩm tại nhà trong 1 ngày.";
    }
  }

  // Cập nhật hình
  var hinh = divChiTiet.getElementsByClassName("picture")[0];
  hinh = hinh.getElementsByTagName("img")[0];
  hinh.src = sanPhamHienTai.img;
  document.getElementById("bigimg").src = sanPhamHienTai.img;

  addSmallImg("img/products/huawei-mate-20-pro-green-600x600.jpg");
  addSmallImg("img/chitietsanpham/oppo-f9-mau-do-1-org.jpg");
  addSmallImg("img/chitietsanpham/oppo-f9-mau-do-2-org.jpg");
  addSmallImg("img/chitietsanpham/oppo-f9-mau-do-3-org.jpg");
  addSmallImg("img/products/huawei-mate-20-pro-green-600x600.jpg");
  addSmallImg("img/chitietsanpham/oppo-f9-mau-do-3-org.jpg");
  addSmallImg("img/products/huawei-mate-20-pro-green-600x600.jpg");

  var owl = $(".owl-carousel");
  owl.owlCarousel({
    items: 5,
    center: true,
    smartSpeed: 450,
  });
}

function getDetailPromo(sp) {
  switch (sp.promo.name) {
    case "tragop":
      var span =
        `<span style="font-weight: bold"> lãi suất ` +
        sp.promo.value +
        `% </span>`;
      return (
        `Khách hàng có thể mua trả góp sản phẩm với ` +
        span +
        `với thời hạn 6 tháng kể từ khi mua hàng.`
      );
    case "giamgia":
      var span =
        `<span style="font-weight: bold">` + sp.promo.value + `</span>`;
      return (
        `Khách hàng sẽ được giảm ` +
        span +
        `₫ khi tới mua trực tiếp tại cửa hàng`
      );
    case "moiramat":
      return `Khách hàng sẽ được thử máy miễn phí tại cửa hàng. Có thể đổi trả lỗi trong vòng 2 tháng.`;
    case "giareonline":
      var del = stringToNum(sp.price) - stringToNum(sp.promo.value);
      var span =
        `<span style="font-weight: bold">` + numToString(del) + `</span>`;
      return (
        `Sản phẩm sẽ được giảm ` +
        span +
        `₫ khi mua hàng online bằng thẻ VPBank hoặc tin nhắn SMS`
      );
    default:
      var span = `<span style="font-weight: bold">61 xe Wave Alpha</span>`;
      return `Cơ hội trúng ` + span + ` khi trả góp Home Credit`;
  }
}

function addThongSo(ten, giatri) {
  return (
    `<li>
                <p>` +
    ten +
    `</p>
                <div>` +
    giatri +
    `</div>
            </li>`
  );
}

function addSmallImg(img) {
  var newDiv =
    `<div class='item'>
                        <a>
                            <img src=` +
    img +
    ` onclick="changepic(this.src)">
                        </a>
                    </div>`;
  var banner = document.getElementsByClassName("owl-carousel")[0];
  banner.innerHTML += newDiv;
}

function opencertain() {
  document.getElementById("overlaycertainimg").style.transform = "scale(1)";
}

function closecertain() {
  document.getElementById("overlaycertainimg").style.transform = "scale(0)";
}

function changepic(src) {
  document.getElementById("bigimg").src = src;
}

function addKhungSanPham(list_sanpham, tenKhung, color, ele) {
  var gradient =
    `background-image: linear-gradient(120deg, ` +
    color[0] +
    ` 0%, ` +
    color[1] +
    ` 50%, ` +
    color[0] +
    ` 100%);`;
  var borderColor = `border-color: ` + color[0];

  var s =
    `<div class="khungSanPham" style="` +
    borderColor +
    `">
                <h3 class="tenKhung" style="` +
    gradient +
    `">* ` +
    tenKhung +
    ` *</h3>
                <div class="listSpTrongKhung flexContain">`;

  for (var i = 0; i < list_sanpham.length; i++) {
    s += addProduct(list_sanpham[i], null, true);
  }

  ele.innerHTML += s;
}

function suggestion() {
  const giaSanPhamHienTai = stringToNum(sanPhamHienTai.price);

  const sanPhamTuongTu = list_products
    .filter((_) => _.masp !== sanPhamHienTai.masp)
    .map((sanPham) => {
      const giaSanPham = stringToNum(sanPham.price);
      let giaTienGanGiong = Math.abs(giaSanPham - giaSanPhamHienTai) < 1000000;

      let soLuongChiTietGiongNhau = 0;
      for (let key in sanPham.detail) {
        if (sanPham.detail[key] == sanPhamHienTai.detail[key])
          soLuongChiTietGiongNhau++;
      }
      let giongThongSoKyThuat = soLuongChiTietGiongNhau >= 3;
      let cungHangSanXuat = sanPham.company === sanPhamHienTai.company;
      let cungLoaiKhuyenMai =
        sanPham.promo?.name === sanPhamHienTai.promo?.name;
      let soDanhGia = Number.parseInt(sanPham.rateCount, 10);
      let soSao = Number.parseInt(sanPham.star, 10);

      let diem = 0;
      if (giaTienGanGiong) diem += 20;
      if (giongThongSoKyThuat) diem += soLuongChiTietGiongNhau;
      if (cungHangSanXuat) diem += 15;
      if (cungLoaiKhuyenMai) diem += 10;
      if (soDanhGia > 0) diem += (soDanhGia + "").length;
      diem += soSao;

      return { ...sanPham, diem: diem };
    })
    .sort((a, b) => b.diem - a.diem)
    .slice(0, 10);

  if (sanPhamTuongTu.length) {
    let div = document.getElementById("goiYSanPham");
    addKhungSanPham(
      sanPhamTuongTu,
      "Bạn có thể thích",
      ["#434aa8", "#ec1f1f"],
      div,
    );
  }
}
