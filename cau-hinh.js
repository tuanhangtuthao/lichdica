// ═══════════════════════════════════════════════════════════════
// CẤU HÌNH XƯỞNG - nạp ĐẦU TIÊN ở mọi trang (trước mọi script khác)
// ═══════════════════════════════════════════════════════════════
// Cùng một bộ code phục vụ nhiều "xưởng", mỗi xưởng một DATABASE RIÊNG nên
// không xem được dữ liệu của nhau, kể cả gọi thẳng vào database:
//
//   https://<web>/...       -> Sản xuất (Phân Xưởng 1) - database hiện tại
//   https://<web>/qc/...    -> QC                      - database riêng của QC
//
// Xưởng chọn theo ĐƯỜNG DẪN, không theo lựa chọn lưu trên máy: mở link nào là
// đúng xưởng đó, không có chuyện điện thoại "kẹt" ở nhầm xưởng.
// Trang chỉ cần đọc CAU_HINH.SB_URL / CAU_HINH.SB_KEY thay vì ghi cứng.
//
// THÊM XƯỞNG MỚI: thêm 1 mục vào XUONG bên dưới (tiền tố đường dẫn + database),
// và thêm dòng chuyển tiền tố đó về cùng bộ file web trong file _redirects.
//
// SB_SCHEMA: Supabase gói miễn phí chỉ cho 2 database (SX, QC) nên Kỹ Thuật
// CNC nằm trong database QC nhưng ở NGĂN RIÊNG (schema "kt", sql/kt-1-tao-ngan-kt.sql):
// bảng riêng, nhân viên riêng. Trang tạo client bằng CAU_HINH.SB_OPT để vào đúng ngăn.
(function () {
  'use strict';

  const XUONG = {
    SX: {
      ma: 'SX', ten: 'Phân Xưởng 1', tien_to: '',
      SB_URL: 'https://xtutpuwesganunktrxcv.supabase.co',
      SB_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0dXRwdXdlc2dhbnVua3RyeGN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2NzQzMjksImV4cCI6MjA5MjI1MDMyOX0.0LWgIofa8QuMqP5Sjr3QdAK1tbH6aOljbqqXdrtrLc4',
    },
    QC: {
      ma: 'QC', ten: 'QC', tien_to: '/qc',
      // Trang xưởng này không dùng: ẩn mọi đường link tới (thêm chặn trong _redirects)
      an_trang: ['nhansu-ca'],
      SB_URL: 'https://lvqloajqzjlqofbxgimm.supabase.co',
      SB_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2cWxvYWpxempscW9mYnhnaW1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4OTY5NzYsImV4cCI6MjEwMzQ3Mjk3Nn0.EllSuxT94UXBHUnZJY7cmiqF8HjwQwFLjV5UxELjovo',
    },
    KT: {
      ma: 'KT', ten: 'Kỹ Thuật CNC', tien_to: '/kt',
      an_trang: ['nhansu-ca'],
      // cùng database với QC, khác ngăn (schema)
      SB_URL: 'https://lvqloajqzjlqofbxgimm.supabase.co',
      SB_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2cWxvYWpxempscW9mYnhnaW1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4OTY5NzYsImV4cCI6MjEwMzQ3Mjk3Nn0.EllSuxT94UXBHUnZJY7cmiqF8HjwQwFLjV5UxELjovo',
      SB_SCHEMA: 'kt',
    },
  };

  const duong = location.pathname.toLowerCase();
  const ma = Object.keys(XUONG).find(m => XUONG[m].tien_to &&
    (duong === XUONG[m].tien_to || duong.startsWith(XUONG[m].tien_to + '/'))) || 'SX';
  const ch = Object.assign({}, XUONG[ma]);
  ch.SB_OK = /^https:\/\//.test(ch.SB_URL) && !!ch.SB_KEY;
  // tuỳ chọn cho supabase.createClient(SB_URL, SB_KEY, CAU_HINH.SB_OPT): vào đúng ngăn
  ch.SB_OPT = ch.SB_SCHEMA ? { db: { schema: ch.SB_SCHEMA } } : undefined;
  // Danh sách mọi xưởng (khoá anon vốn công khai): trang dùng chung cả nhà máy
  // như 5S cần đọc thêm danh sách nhân viên của xưởng khác.
  ch.cac_xuong = XUONG;
  // 5S dùng chung cả nhà máy: mọi lượt chấm nằm ở database Sản xuất (/qc/5s, /kt/5s chuyển về
  // trang 5S của SX). Trang nào chỉ ĐỌC 5S (điểm đánh giá, ca của tôi, trợ lý) lấy s5_checks từ
  // đây qua sb5 thay vì database của xưởng mình, không thì ở QC / KT luôn thấy 0 lỗi 5S.
  ch.SB5_URL = XUONG.SX.SB_URL;
  ch.SB5_KEY = XUONG.SX.SB_KEY;
  // ── Phân xưởng 1 / 2 (cùng database SX, cột employees.px; QC, KT không có) ──
  // Người xem chọn PX bằng nút góc phải, lưu trên máy. Trang lọc nhân viên qua locPX().
  ch.px = ma === 'SX' && localStorage.getItem('px_chon') === 'PX2' ? 'PX2' : 'PX1';
  if (ma === 'SX' && ch.px === 'PX2') ch.ten = 'Phân Xưởng 2';
  window.locPX = function (ds) { return ma !== 'SX' ? ds : (ds || []).filter(function (e) { return (e.px || 'PX1') === ch.px; }); };
  window.doiPX = function (p) { localStorage.setItem('px_chon', p); location.reload(); };
  window.CAU_HINH = ch;

  // ── Đọc hết mọi dòng ──
  // Supabase trả TỐI ĐA 1000 dòng mỗi lần hỏi, dư thì cắt im lặng (5S tháng
  // 10/2026 có 1334 lượt -> mất hết các ngày sau 10/10). Bảng lớn đọc theo
  // trang 1000 dòng. taoQ: hàm tạo câu hỏi MỚI mỗi lần, phải có order (thêm
  // order('id') cho thứ tự cố định). Trả { data, error } như supabase-js.
  window.docHet = async function (taoQ) {
    const TRANG = 1000;
    let tu = 0, kq = [];
    for (;;) {
      const { data, error } = await taoQ().range(tu, tu + TRANG - 1);
      if (error) return { data: kq, error };
      kq = kq.concat(data || []);
      if (!data || data.length < TRANG) return { data: kq, error: null };
      tu += TRANG;
    }
  };

  // ── Tách dữ liệu nhớ trên trình duyệt giữa các xưởng ──
  // Hai xưởng chung một tên miền nên chung localStorage / sessionStorage: không
  // tách thì MSNV đã xem gần đây, tên người kiểm 5S... của SX hiện sang QC.
  // Thêm tiền tố "qc:" vào mọi khoá khi đang ở QC. SX giữ nguyên khoá cũ nên
  // dữ liệu đã nhớ trên máy của SX không mất.
  if (ma !== 'SX') {
    const tt = ma.toLowerCase() + ':';
    const P = Storage.prototype;
    const get = P.getItem, set = P.setItem, rem = P.removeItem;
    P.getItem    = function (k)    { return get.call(this, tt + k); };
    P.setItem    = function (k, v) { return set.call(this, tt + k, v); };
    P.removeItem = function (k)    { return rem.call(this, tt + k); };
  }

  // ── Ẩn trang xưởng không dùng ──
  // Mọi link trang đều dạng <a href="ten-trang.html"> (menu, thanh dưới, ô
  // tính năng) nên một dòng CSS là ẩn hết, kể cả menu vẽ thêm về sau.
  if (ch.an_trang && ch.an_trang.length) {
    const st = document.createElement('style');
    st.textContent = ch.an_trang.map(function (t) {
      return 'a[href="' + t + '.html"],a[href^="' + t + '.html?"],a[href^="' + t + '.html#"]';
    }).join(',') + '{display:none!important}';
    document.head.appendChild(st);
  }

  // ── Tên xưởng trên giao diện ──
  // Các trang ghi cứng "Phân Xưởng 1" (tiêu đề, đầu trang, trợ lý...). Ở xưởng
  // khác thì đổi chữ đó thành tên xưởng, kể cả phần trang vẽ thêm về sau.
  if (ma !== 'SX' || ch.px === 'PX2') {
    const GOC = /Phân Xưởng 1/g;
    const doiChu = function (goc) {
      const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode())
        if (n.nodeValue.indexOf('Phân Xưởng 1') >= 0) n.nodeValue = n.nodeValue.replace(GOC, ch.ten);
      if (goc.querySelectorAll) goc.querySelectorAll('[aria-label*="Phân Xưởng 1"]').forEach(function (e) {
        e.setAttribute('aria-label', e.getAttribute('aria-label').replace(GOC, ch.ten));
      });
    };
    document.addEventListener('DOMContentLoaded', function () {
      document.title = document.title.replace(GOC, ch.ten);
      doiChu(document.body);
      new MutationObserver(function (ds) {
        ds.forEach(function (d) { d.addedNodes.forEach(function (n) {
          if (n.nodeType === 1) doiChu(n);
          else if (n.nodeType === 3 && n.nodeValue.indexOf('Phân Xưởng 1') >= 0) n.nodeValue = n.nodeValue.replace(GOC, ch.ten);
        }); });
      }).observe(document.body, { childList: true, subtree: true });
    });
  }

  if (ma === 'SX') {
    document.addEventListener('DOMContentLoaded', function () {
      const s = document.createElement('select');
      s.setAttribute('aria-label', 'Chọn phân xưởng');
      s.style.cssText = 'position:fixed;top:6px;right:6px;z-index:9999;font:700 13px system-ui,sans-serif;padding:4px 8px;' +
        'border-radius:8px;border:1px solid #94a3b8;background:#fff;color:#16202B;opacity:.92';
      s.innerHTML = '<option value="PX1">PX1</option><option value="PX2">PX2</option>';
      s.value = ch.px;
      s.onchange = function () { window.doiPX(s.value); };
      document.body.appendChild(s);
    });
  }

  // Xưởng chưa có database (chưa cấu hình) thì báo rõ thay vì trang trắng
  if (!ch.SB_OK) {
    document.addEventListener('DOMContentLoaded', function () {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;' +
        'padding:24px;background:#F4F5F3;font:600 16px/1.5 system-ui,sans-serif;color:#16202B;text-align:center';
      d.textContent = 'Xưởng "' + ch.ten + '" chưa được nối với database. Liên hệ người quản lý web.';
      document.body.appendChild(d);
    });
  }
})();
