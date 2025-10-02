# TikTok Latest Clips (Netlify)

โค้ดนี้สร้างเว็บหน้าเดียวที่แสดง **คลิปล่าสุดของ TikTok** จากรายชื่อผู้ใช้ที่กำหนด โดยใช้ **Netlify Functions** ในการดึงข้อมูลโปรไฟล์ (public) แล้วฝั่งหน้าเว็บจะ embed คลิปล่าสุดให้อัตโนมัติ

> ⚠️ หมายเหตุ: โค้ดนี้ใช้การ parse ข้อมูลจาก HTML สาธารณะของ TikTok (ไม่มีการใช้ Private API) จึงอาจเปลี่ยนแปลงได้ถ้า TikTok ปรับโครงสร้างหน้าเว็บหรือมีมาตรการบล็อกบ็อตเข้มงวดขึ้น

## โครงสร้าง
```
.
├── index.html
├── styles.css
├── script.js
├── creators.json          # รายชื่อผู้ใช้ TikTok ที่ต้องการโชว์ (แก้ไขได้)
├── netlify.toml
└── netlify
    └── functions
        └── feed.js        # Serverless function: คืนข้อมูลคลิปล่าสุดของผู้ใช้ที่ระบุ
```

## แก้รายชื่อผู้ใช้
เปิดไฟล์ `creators.json` แล้วแก้ไข array เป็น username (ไม่ต้องมี @)

เริ่มต้นมีตัวอย่าง:
```json
[
  "janistarrr",
  "janebeautyoffice",
  "projectkhondang"
]
```

## วิธี Deploy บน Netlify
1. สร้าง repository ใหม่ (GitHub/GitLab/Bitbucket) แล้วอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้
2. เข้า Netlify: **Add new site → Import from Git**
3. ระหว่างตั้งค่า ให้ตั้ง
   - **Framework preset**: None
   - **Build command**: (ปล่อยว่าง)
   - **Publish directory**: `.`
   - **Functions directory**: `netlify/functions`
4. Deploy เสร็จจะได้โดเมน (เช่น `https://your-site.netlify.app`). เปิดดูหน้าเว็บได้เลย
5. การเรียกฟังก์ชันจะอยู่ที่ `/.netlify/functions/feed?user=<username>` (ระบบหน้าเว็บเรียกให้อัตโนมัติ)

## การใช้งาน
- หน้าเว็บจะโหลดรายชื่อจาก `creators.json` มาใส่ใน select แบบ multiple
- กด **แสดงคลิปล่าสุด** เพื่อดึงคลิปล่าสุดของทุก username ที่เลือก
- ถ้าต้องการ refresh ข้อมูล กดปุ่ม **รีเฟรช** ได้ตลอดเวลา

## ปัญหาที่พบบ่อย
- ถ้าโหลดไม่ได้/ไม่เจอ `SIGI_STATE`: เป็นไปได้ว่า TikTok บล็อก request จาก Serverless
  - ลอง **Deploy ใหม่** หรือ **กด Refresh** อีกครั้ง
  - หรือใช้งานบน Netlify plan ที่รองรับ IP/edge ต่างกัน
- ถ้าอยากแสดงมากกว่า 1 คลิป: ปรับใน `feed.js` ให้คืนมาหลายรายการ แล้ววนแสดงใน `script.js`

## ใบอนุญาตการใช้งาน
- ใช้ข้อมูลสาธารณะจาก TikTok ตามการฝังแบบ Embed ของแพลตฟอร์ม
- โปรดตรวจสอบเงื่อนไขการใช้งานของ TikTok และ Netlify ก่อนนำไปใช้งานจริง