[English](README.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | ไทย

# Kanaderu Modloader

> [!WARNING]
> README และข้อความในม็อดของภาษานี้แปลด้วย AI อาจมีข้อผิดพลาดได้

ม็อดโหลดเดอร์สำหรับ [Kanaderu](https://sbcg.succi-brand.com/games/kanaderu/) ที่สร้างด้วยไวบ์โค้ดดิ้งแบบจัดเต็ม มีตัวนำเข้าชาร์ต A Dance of Fire and Ice ให้เล่นชาร์ต ADOFAI ในเกมนี้ได้ พร้อมตัวแก้ไขชาร์ตเบื้องต้นและตัวเลือกเพลง นอกจากนี้ยังมีฟีเจอร์อำนวยความสะดวก เช่น No Fail, Autoplay การปรับความเร็วการเลื่อน การเลื่อนไปยังจุดต่าง ๆ ในเพลง การเปิดหรือปิดเสียงเอฟเฟกต์ และการข้ามช่วงเริ่มต้นและช่วงท้าย

> [!WARNING]
> ตัวเกมเองก็เขียนแบบไวบ์โค้ด ม็อดโหลดเดอร์นี้จึงเป็นไวบ์โค้ดเหมือนกัน เขียนแบบปล่อยมือมาก และไม่ได้คุณภาพอย่างที่อยากได้ แต่ใช้งานได้ และแข็งแรงเกินคาด<br>
> ถ้ากำลังหาเกมจังหวะที่ทำมาดี ลองดู [A Dance of Fire and Ice หรือ Rhythm Doctor](https://7thbe.at/) ทั้งคู่ดีมาก และไม่ได้เป็นไวบ์โค้ด!

## ติดตั้ง

1. ติดตั้ง [Violentmonkey](https://violentmonkey.github.io/) สำหรับเบราว์เซอร์บนเดสก์ท็อปหรือ Android หรือใช้ [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887) บน iOS
2. เพิ่ม [`kanaderu-modloader.min.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.min.user.js) (แนะนำ ประหยัดพื้นที่) หรือ [`kanaderu-modloader.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js) (เปิดดูโค้ดได้)
3. เปิด https://sbcg.succi-brand.com/kanaderu/ หรือเปิด URL ของ iframe เกมโดยตรงที่ https://sbcg.succi-brand.com/games/kanaderu/

## วิธีใช้งาน
ใช้เมนูของตัวจัดการ userscript เพื่อเปิดหรือปิดตัวนำเข้า ADOFAI, QOL หรือม็อดเสริมอื่น ม็อดหลักบางตัวจำเป็นต่อการทำงานของม็อดโหลดเดอร์ จึงปิดไม่ได้

### ตัวนำเข้า ADOFAI
ใช้ปุ่ม **ADOFAI** เพื่อนำเข้าเลเวล .adofai และเพลง (.ogg หรือ .wav) จากนั้นชาร์ตจะโผล่ด้านบนของรายการโหมดเพลง หาชาร์ต ADOFAI ได้ที่ https://tuforums.com/levels โปรดเคารพนโยบายการใช้งานของศิลปินด้วย

### ฟีเจอร์อำนวยความสะดวก (QOL)
ตัวเลือก QOL เช่น No Fail, Autoplay, ตัวนับคอมโบ, ปิดเสียงเอฟเฟกต์, แถบเลื่อนเพลง และความเร็วการเลื่อน อยู่ในปุ่ม **QOL** ข้าง ๆ ตัวนับคอมโบเปิดไว้เป็นค่าเริ่มต้น และการตั้งค่า QOL จะถูกบันทึกไว้ No Fail, Autoplay, แถบเลื่อนเพลง และความเร็วการเลื่อนใช้ได้เฉพาะชาร์ตกำหนดเอง เพื่อกันการโกงในเกมหลัก

### เพลงที่เพิ่มเอง
ใช้ **เพลงของฉัน** เพื่อนำเข้า เล่น ส่งออก หรือลบชาร์ตจากรายการเพลง เพลงที่เพิ่มจะแสดงให้เลือกเล่นในโหมดเพลงทั้งระดับปกติ ยาก และฝันร้าย

### ตัวแก้ไขชาร์ต
เปิด **ตัวแก้ไข** เพื่อสร้างชาร์ต [ไฟล์ `.kanaderu`](docs/editor.md) จะเก็บเฉพาะชาร์ต ให้เก็บไฟล์เสียงแยกไว้ และส่งทั้งสองไฟล์ไปด้วยกันเมื่อต้องการแชร์

## ม็อดกำหนดเอง

ดู[คู่มือสำหรับนักพัฒนา](docs/README.md)เพื่อเรียนรู้เกี่ยวกับ[การสร้างม็อด](docs/creating-a-mod.md) [การใช้ API สำหรับฮุก](docs/hooking-api.md) [ส่วนควบคุม UI](docs/ui-api.md) และ[ตัวโหลดเพลงแบบกำหนดเอง](docs/custom-song-loaders.md) คุณยังขอให้เอเจนต์เขียนโค้ดศึกษาที่เก็บโค้ดนี้แล้วสร้างม็อด Kanaderu ที่ใช้งานได้กับม็อดโหลดเดอร์นี้และ API ที่มีให้ได้ด้วย

คุณสามารถฝังม็อดไว้ใน userscript ของม็อดโหลดเดอร์หรือติดตั้งเป็น userscript แยกต่างหากก็ได้ API สำหรับฮุกและ UI ช่วยให้พัฒนาม็อดกำหนดเองได้ง่ายขึ้น

### ม็อดภายนอก (แนะนำ)
อ็อบเจ็กต์ม็อดยังส่งเป็น userscript แยกที่เรียก `window.__kanaderu.register(mod)` ได้

### ม็อดที่ฝังไว้
ม็อดกำหนดเองใส่ในโฟลเดอร์ `mods/` ได้ แต่ละ `mods/<id>/index.ts` ส่งออก `const mod` จากนั้นสร้างใหม่ด้วย `npm run build` เพื่อได้ userscript แบบย่อและไม่ย่อที่มีม็อดนั้น

> [!TIP]
> ม็อดหลักเองก็เป็นม็อดที่ฝังไว้ และอยู่ใน `src/coremods/` ถ้าจะดูเป็นตัวอย่างตอนสร้างม็อด ตัวนำเข้า ADOFAI อยู่ที่ `src/coremods/adofai/` ตัวโหลดเพลงชาร์ตกำหนดเองอยู่ที่ `src/coremods/custom/` และม็อด QOL อยู่ที่ `src/coremods/qol/`

## การสร้าง

```bash
npm install # ติดตั้งแพ็กเกจที่จำเป็นสำหรับการบิลด์
npm run build
npm test # รันการทดสอบ
```

- หลังเว็บ Kanaderu อัปเดต [`AGENTS.md`](AGENTS.md) มีเอกสารช่วยเอเจนต์เขียนโค้ดที่เข้ากันได้ให้แก้ส่วนที่เปลี่ยนไป
- แก้ซอร์ส TypeScript ใต้ `src/` ม็อดโหลดเดอร์อยู่ใน `src/modloader/`, `src/hooking/` และ `src/ui/`

การรัน `npm run build` จะเขียนทั้ง [`kanaderu-modloader.min.user.js`](kanaderu-modloader.min.user.js) และ [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js) พร้อมโหลดเดอร์ ม็อดหลัก และม็อดที่ฝังไว้ ใช้ไฟล์แบบย่อในตัวจัดการ ส่วนไฟล์ไม่ย่อมีไว้เปิดดูโค้ด
