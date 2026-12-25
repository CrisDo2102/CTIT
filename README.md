# CTIT — Closed Thinking Institute of Technology

Website học tập và giới thiệu của CTIT: https://ctit-five.vercel.app

## Công nghệ

Next.js, React, TypeScript. Nội dung lấy từ Google Sheets, ảnh nằm trong `public/images`.

## Chạy trên máy

```bash
npm ci
cp .env.example .env.local   # điền giá trị riêng, không đưa lên GitHub
npm run dev
```

Mở http://localhost:3000.

## Kiểm tra

```bash
npm run ci
```

## Bảo mật

- Không commit file `.env*` hay bất kỳ khóa, mật khẩu nào.
- Phát hiện lỗ hổng: xem [SECURITY.md](SECURITY.md), báo riêng, không mở issue công khai.