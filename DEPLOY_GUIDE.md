# 🚀 Hướng Dẫn Deploy Web Lên AWS EC2

## Giai đoạn 1: "Lift & Shift" (Quy mô nhỏ)

**Mục tiêu:** Đưa hệ thống lên Cloud nhanh nhất có thể mà không thay đổi cấu trúc code.

---

## 📋 Bước 1: Tạo AWS Account

1. Truy cập https://aws.amazon.com
2. Click **"Create an AWS Account"**
3. Điền thông tin và xác minh (cần thẻ credit/debit)
4. Chọn **Free Tier** để học miễn phí 12 tháng

---

## 📋 Bước 2: Tạo EC2 Instance

### 2.1. Vào EC2 Dashboard
1. Đăng nhập AWS Console
2. Tìm kiếm **"EC2"** và click vào

### 2.2. Launch Instance
1. Click **"Launch Instance"**
2. Cấu hình như sau:

| Mục | Giá trị |
|-----|---------|
| **Name** | `my-first-web-server` |
| **AMI** | Ubuntu Server 22.04 LTS (Free tier) |
| **Instance Type** | t2.micro (Free tier) |
| **Key pair** | Tạo mới → Đặt tên `my-key` → Download file .pem |

### 2.3. Cấu hình Security Group
Click **"Edit"** ở phần Network settings và thêm các rule:

| Type | Port | Source | Mô tả |
|------|------|--------|-------|
| SSH | 22 | My IP | Để SSH vào server |
| HTTP | 80 | 0.0.0.0/0 | Cho phép truy cập web |
| HTTPS | 443 | 0.0.0.0/0 | Cho HTTPS (sau này) |
| Custom TCP | 3000 | 0.0.0.0/0 | Port của ứng dụng Node.js |

3. Click **"Launch Instance"**

---

## 📋 Bước 3: Kết nối vào EC2

### Trên Windows (dùng PowerShell hoặc Git Bash):

```bash
# Di chuyển vào thư mục chứa file key
cd Downloads

# Đổi quyền file key (Git Bash)
chmod 400 my-key.pem

# Kết nối SSH
ssh -i "my-key.pem" ubuntu@<EC2_PUBLIC_IP>
```

> 💡 **Lấy EC2 Public IP:** Vào EC2 Dashboard → Instances → Click vào instance → Copy **Public IPv4 address**

---

## 📋 Bước 4: Cài đặt môi trường trên EC2

Sau khi SSH vào EC2, chạy các lệnh sau:

```bash
# Cập nhật hệ thống
sudo apt update && sudo apt upgrade -y

# Cài Node.js 20 (LTS - khuyên dùng)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Kiểm tra version
node --version
npm --version

# Tạo thư mục cho ứng dụng
mkdir -p ~/myapp
cd ~/myapp
```

---

## 📋 Bước 5: Upload code lên EC2

### Cách 1: Dùng SCP (từ máy local)

```bash
# Mở terminal mới trên máy local
scp -i "my-key.pem" -r /path/to/day1_deployweb/* ubuntu@<EC2_PUBLIC_IP>:~/myapp/
```

### Cách 2: Clone từ GitHub (khuyên dùng)

```bash
# Trên EC2
cd ~/myapp
git clone <your-repo-url> .
```

### Cách 3: Copy-paste thủ công

```bash
# Tạo file server.js
nano server.js
# Paste nội dung, Ctrl+X, Y, Enter để lưu

# Tạo file package.json
nano package.json
# Paste nội dung

# Tạo thư mục public và file HTML
mkdir -p public
nano public/index.html
# Paste nội dung
```

---

## 📋 Bước 6: Chạy ứng dụng

```bash
# Cài dependencies
cd ~/myapp
npm install

# Chạy ứng dụng
npm start
```

---

## 📋 Bước 7: Truy cập website

Mở trình duyệt và truy cập:
```
http://<EC2_PUBLIC_IP>:3000
```

🎉 **Chúc mừng! Website của bạn đã online trên Cloud!**

---

## 📋 Bước 8: Chạy ứng dụng 24/7 với PM2

```bash
# Cài PM2 (Process Manager)
sudo npm install -g pm2

# Chạy ứng dụng với PM2
pm2 start server.js --name "my-web-app"

# Thiết lập auto-start khi reboot
pm2 startup
pm2 save

# Các lệnh PM2 hữu ích
pm2 status          # Xem trạng thái
pm2 logs            # Xem logs
pm2 restart all     # Restart ứng dụng
pm2 stop all        # Dừng ứng dụng
pm2 stop my-web-app    # Hoặc dừng 1 app cụ thể
```

---

## 📋 Bước 9 (Nâng cao): Dùng Nginx làm Reverse Proxy

```bash
# Cài Nginx
sudo apt install nginx -y

# Tạo config
sudo nano /etc/nginx/sites-available/myapp
```

Paste nội dung sau:
```nginx
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable config
sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test và restart Nginx
sudo nginx -t
sudo systemctl restart nginx
```

Bây giờ truy cập: `http://<EC2_PUBLIC_IP>` (không cần port 3000)

---

## 🔒 Lưu ý bảo mật

1. **Không bao giờ** share file `.pem` key
2. **Không commit** file `.pem` lên GitHub
3. Thường xuyên **update** hệ thống: `sudo apt update && sudo apt upgrade -y`
4. Chỉ mở **những port cần thiết** trong Security Group

---

## 💰 Chi phí

- **Free Tier** (12 tháng đầu): t2.micro **MIỄN PHÍ** 750 giờ/tháng
- Sau Free Tier: ~$8-10/tháng cho t2.micro

---

## 📚 Các bước tiếp theo

- [ ] Thêm domain name (Route 53)
- [ ] Cài SSL/HTTPS (Let's Encrypt)
- [ ] Thiết lập database (RDS)
- [ ] Học về Auto Scaling
- [ ] Tìm hiểu Elastic Load Balancer

---

**Happy Learning! 🎓**
