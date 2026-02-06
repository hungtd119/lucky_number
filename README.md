# Chọn số 1–99 – Ghi vào Google Sheet

Trang web đơn giản (React) cho mọi người chọn một số từ 1 đến 99. Dữ liệu gửi về Google Sheet. Số đã chọn sẽ không còn trong danh sách; mỗi người chỉ được chọn một số.

## Tính năng

- Chọn số từ **1 đến 99**
- **Form nhập tên** để biết ai chọn số nào
- **Ghi dữ liệu vào Google Sheet** (qua Google Apps Script)
- **Số đã chọn** không hiển thị nữa (ẩn trong danh sách)
- **Mỗi người chỉ được chọn một số** (kiểm tra theo tên, cả client và server)

## Chạy local

```bash
npm install
cp .env.example .env
# Sửa .env: điền VITE_GOOGLE_SCRIPT_URL (xem bước Google Sheet bên dưới)
npm run dev
```

Mở http://localhost:5173

## Build & deploy trang web

```bash
npm run build
```

Thư mục `dist/` có thể deploy lên Vercel, Netlify, GitHub Pages, v.v.

**Lưu ý:** Khi deploy, cấu hình biến môi trường `VITE_GOOGLE_SCRIPT_URL` đúng với URL Web app của Google Apps Script (ví dụ trong Vercel: Settings → Environment Variables).

## Cấu hình Google Sheet (bắt buộc để ghi dữ liệu)

### 1. Tạo Google Sheet

- Vào [Google Sheet](https://sheets.google.com), tạo bảng tính mới (hoặc dùng bảng có sẵn).

### 2. Mở Apps Script

- Trong sheet: menu **Extensions** → **Apps Script**.
- Xóa code mặc định, mở file `google-apps-script/Code.gs` trong repo, copy toàn bộ và dán vào editor Apps Script.

### 3. Tên sheet dữ liệu

- Script mặc định dùng sheet tên **"Data"**. Nếu chưa có, khi chạy lần đầu script sẽ tạo sheet "Data" và thêm dòng tiêu đề: `Tên | Số | Thời gian`.
- Muốn dùng sheet khác: trong `Code.gs` sửa hằng số `SHEET_NAME`.

### 4. Deploy Web app

- Trong Apps Script: **Deploy** → **New deployment**.
- Chọn **Web app**.
  - **Execute as:** Me (tài khoản của bạn).
  - **Who has access:** **Anyone** (để trang web publish bên ngoài gọi được).
- Bấm **Deploy**, copy **URL** (dạng `https://script.google.com/macros/s/.../exec`).

### 5. Gắn URL vào project

- Tạo file `.env` (copy từ `.env.example`).
- Điền: `VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/.../exec` (URL vừa copy, không thêm `/` ở cuối).

Sau khi có `.env` và chạy lại `npm run dev` (hoặc build lại), form sẽ load danh sách số đã chọn từ sheet và gửi dữ liệu mới về sheet khi submit.

## Công nghệ

- **React 18** + **TypeScript**
- **Vite**
- **Google Sheets** qua **Google Apps Script** (doGet / doPost)
