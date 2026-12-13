/* ==========================================================================
   Offline Course Q&A Chatbot (Strictly scoped to website content)
   Zero external requests — runs offline in browser and file:// contexts.
   ========================================================================== */

(function (global) {
  'use strict';

  const KNOWLEDGE_BASE = [
    {
      id: 'overview',
      title: 'ภาพรวมรายวิชาและวัตถุประสงค์',
      keywords: [
        'รายวิชา', 'วิชา', 'เกี่ยวกับอะไร', 'วัตถุประสงค์', 'เรียนอะไร', 'มีกี่หน่วย',
        'บทเรียน', 'เนื้อหาทั้งหมด', 'ภาพรวม', 'เหมาะกับใคร', 'ผู้สูงอายุคือ',
        '6 หน่วย', 'หน่วยเรียน', 'สรุปเนื้อหา', 'สรุปบทเรียน', 'หัวข้อบทเรียน'
      ],
      answer:
        'เว็บไซต์นี้เป็นสื่อการเรียนรู้รายวิชา "การดูแลสุขภาพผู้สูงอายุ" ประกอบด้วย 6 หน่วยการเรียนรู้ ได้แก่:\n' +
        '• หน่วยที่ 1: การเปลี่ยนแปลงทางร่างกาย จิตใจ และสังคม\n' +
        '• หน่วยที่ 2: โภชนาการและการออกกำลังกายที่เหมาะสม\n' +
        '• หน่วยที่ 3: การดูแลกิจวัตรประจำวันและป้องกันการหกล้ม\n' +
        '• หน่วยที่ 4: โรคเรื้อรังและการใช้ยาอย่างปลอดภัย\n' +
        '• หน่วยที่ 5: สุขภาพจิต ภาวะสมองเสื่อม และการสื่อสาร\n' +
        '• หน่วยที่ 6: การดูแลระยะยาว สิทธิผู้สูงอายุ และการดูแลผู้ดูแล',
      link: { label: 'ดูคลังบทเรียนทั้งหมด', href: 'lessons.html' }
    },
    {
      id: 'unit1',
      title: 'หน่วยที่ 1: การเปลี่ยนแปลงตามวัยและสัญญาณเตือน',
      keywords: [
        'หน่วยที่ 1', 'หน่วย1', 'การเปลี่ยนแปลง', 'ชรา', 'แก่ตัว', 'สัญญาณเตือน',
        'พบแพทย์', 'กล้ามเนื้อ', 'ผิวหนัง', 'สายตา', 'การได้ยิน', 'เหงา', 'เกษียณ', '60 ปี'
      ],
      answer:
        'ในหน่วยที่ 1 สรุปการเปลี่ยนแปลงตามวัย (60 ปีขึ้นไป):\n' +
        '• ร่างกาย: มวลกล้ามเนื้อและกระดูกลดลง ผิวแห้งบาง สายตาและการได้ยินลดลง ไตและระบบย่อยอาหารทำงานช้าลง\n' +
        '• จิตใจ/สังคม: อาจรู้สึกเหงาหรือขาดความมั่นใจหลังเกษียณ ครอบครัวควรช่วยสร้างคุณค่า\n' +
        '• สัญญาณเตือนที่ควรพบแพทย์: น้ำหนักลดไม่ทราบสาเหตุ สับสนเฉียบพลัน หกล้มบ่อย เหนื่อยหอบผิดปกติ หรือซึมเศร้าแยกตัวนานเกิน 2 สัปดาห์',
      link: { label: 'อ่านหน่วยที่ 1 เพิ่มเติม', href: 'lessons.html#unit-1' }
    },
    {
      id: 'unit2-nutrition',
      title: 'หน่วยที่ 2: โภชนาการสำหรับผู้สูงอายุ',
      keywords: [
        'หน่วยที่ 2', 'หน่วย2', 'อาหาร', 'โภชนาการ', 'กินอะไร', 'โปรตีน', 'แคลเซียม',
        'วิตามินดี', 'ดื่มน้ำ', 'น้ำ', 'ท้องผูก', 'เค็ม', 'หวาน', 'มัน', 'ย่อยง่าย', 'มื้ออาหาร'
      ],
      answer:
        'หลักโภชนาการสำหรับผู้สูงอายุในหน่วยที่ 2:\n' +
        '• เน้นโปรตีนคุณภาพดี ย่อยง่าย เช่น เนื้อปลา ไข่ เต้าหู้ นมถั่วเหลือง เพื่อป้องกันกล้ามเนื้อพร่อง\n' +
        '• เสริมแคลเซียมและวิตามินดี (ปลาเล็กปลาน้อย ผักใบเขียว นมพร่องมันเนย แสงแดดอ่อนยามเช้า)\n' +
        '• ลดหวาน มัน เค็ม ปรุงรสอ่อน และแบ่งเป็น 4–5 มื้อเล็ก ๆ หากรับประทานได้น้อย\n' +
        '• จิบน้ำสะอาดสม่ำเสมอ 6–8 แก้ว/วัน (หากไม่มีข้อจำกัดจากโรคหัวใจหรือโรคไต)',
      link: { label: 'อ่านหน่วยที่ 2 เพิ่มเติม', href: 'lessons.html#unit-2' }
    },
    {
      id: 'unit2-exercise',
      title: 'หน่วยที่ 2: การออกกำลังกายที่เหมาะสม',
      keywords: [
        'ออกกำลังกาย', 'เคลื่อนไหว', 'ไทเก๊ก', 'เดิน', 'ปั่นจักรยาน', 'ทรงตัว',
        'ลุกนั่ง', 'เขย่ง', 'กำลังกล้ามเนื้อ', 'ออกกำลัง'
      ],
      answer:
        'แนวทางออกกำลังกายสำหรับผู้สูงอายุในหน่วยที่ 2:\n' +
        '• แอโรบิกเบา ๆ เช่น เดินช้า ปั่นจักรยานอยู่กับที่ หรือรำไทเก๊ก ครั้งละ 20–30 นาที สัปดาห์ละ 3–5 วัน\n' +
        '• ฝึกการทรงตัวและกำลังกล้ามเนื้อ เช่น ลุก-นั่งจากเก้าอี้ที่มีพนักพิง และยืนเขย่งปลายเท้าโดยจับพนักเก้าอี้เพื่อลดโอกาสหกล้ม',
      link: { label: 'อ่านหน่วยที่ 2 เพิ่มเติม', href: 'lessons.html#unit-2' }
    },
    {
      id: 'unit3-falls',
      title: 'หน่วยที่ 3: การป้องกันการหกล้มและจัดสภาพแวดล้อม',
      keywords: [
        'หน่วยที่ 3', 'หน่วย3', 'หกล้ม', 'ล้ม', 'ห้องน้ำ', 'ราวจับ', 'กันลื่น', 'แสงสว่าง',
        'ทางเดิน', 'บันได', 'ชักโครก', 'พรม', 'สายไฟ', 'รองเท้า', 'เตียง', 'หน้ามืด',
        'ห้อยขา', 'adl', 'กิจวัตร', 'สภาพแวดล้อม', 'จัดบ้าน'
      ],
      answer:
        'แนวทางป้องกันการหกล้มและดูแลกิจวัตรประจำวัน (หน่วยที่ 3):\n' +
        '• ก่อนลุกจากเตียง: ให้นั่งห้อยขาข้างเตียง 1–2 นาทีก่อนยืน เพื่อป้องกันหน้ามืดจากความดันตก\n' +
        '• ห้องน้ำ: แยกเปียก-แห้ง ใช้พื้น/แผ่นกันลื่น ติดราวจับข้างชักโครกและจุดอาบน้ำ ใช้ชักโครกนั่งราบ เก้าอี้อาบน้ำที่มั่นคง และประตูเปิดจากด้านนอกได้\n' +
        '• ทางเดิน & แสงสว่าง: เก็บสายไฟและพรมเลื่อนง่าย ติดไฟ Sensor กลางคืนจากเตียงไปห้องน้ำ และสวมรองเท้าหุ้มส้นที่ยึดเกาะดี',
      link: { label: 'เปิดเช็กลิสต์ป้องกันการหกล้ม 12 ข้อ', href: 'assessment.html#checklist' }
    },
    {
      id: 'unit4-meds',
      title: 'หน่วยที่ 4: โรคเรื้อรังและการใช้ยา 5 ถูก',
      keywords: [
        'หน่วยที่ 4', 'หน่วย4', 'ใช้ยา', 'กินยา', 'ทานยา', 'เรื่องยา', 'บริหารยา', 'ยาประจำ',
        '5 ถูก', 'ห้าถูก', 'โรคเรื้อรัง', 'ความดัน', 'เบาหวาน',
        'โรคหัวใจ', 'ข้อเสื่อม', 'บดยา', 'แคปซูล', 'กล่องแบ่งยา', 'ยาชุด', 'ยาลูกกลอน',
        'สมุนไพร', 'ลืมกินยา', 'กินยาซ้ำ', 'กลืนยา'
      ],
      answer:
        'หลักบริหารยา "5 ถูก" และข้อควรระวังโรคเรื้อรังในหน่วยที่ 4:\n' +
        '• หลัก 5 ถูก: ถูกคน • ถูกยา • ถูกขนาด (ใช้ช้อนตวง/กล่องแบ่งยามื้อ) • ถูกเวลา (ก่อน/หลังอาหาร/ก่อนนอน) • ถูกวิธี\n' +
        '• ห้ามบดยาหรือแกะแคปซูลยาออกฤทธิ์เนิ่นเอง หากกลืนลำบากให้ปรึกษาแพทย์หรือเภสัชกรก่อน\n' +
        '• ห้ามเทยารวมขวดเดียว ห้ามซื้อยาชุด/ยาลูกกลอนทานเอง และห้ามหยุดยาความดัน/โรคเรื้อรังเองเมื่ออาการดีขึ้น',
      link: { label: 'อ่านหน่วยที่ 4 เพิ่มเติม', href: 'lessons.html#unit-4' }
    },
    {
      id: 'unit5-dementia',
      title: 'หน่วยที่ 5: สุขภาพจิต สมองเสื่อม และการสื่อสาร',
      keywords: [
        'หน่วยที่ 5', 'หน่วย5', 'สมองเสื่อม', 'หลงลืม', 'อัลไซเมอร์', 'ความจำ',
        'สื่อสาร', 'พูดคุย', 'โต้เถียง', 'ซึมเศร้า', 'สุขภาพจิต', 'กระตุ้นสมอง'
      ],
      answer:
        'การดูแลผู้สูงอายุที่มีภาวะสมองเสื่อมและหลักสื่อสารในหน่วยที่ 5:\n' +
        '• สบตาและอยู่ในระดับสายตาเดียวกัน พูดช้า ๆ ชัด ๆ ด้วยน้ำเสียงนุ่มนวล\n' +
        '• ใช้ประโยคสั้น ถามทีละคำถาม (เช่น เลือกน้ำอุ่นหรือน้ำเย็น)\n' +
        '• หลีกเลี่ยงการโต้เถียงหรือดุว่า หากท่านจำเหตุการณ์คลาดเคลื่อนให้เบี่ยงเบนความสนใจอย่างอ่อนโยน\n' +
        '• ชวนทำกิจกรรมกระตุ้นสมอง เช่น รดน้ำต้นไม้ พับผ้า เล่าเรื่องอดีต หรือฟังเพลงที่คุ้นเคย',
      link: { label: 'อ่านหน่วยที่ 5 เพิ่มเติม', href: 'lessons.html#unit-5' }
    },
    {
      id: 'unit6-caregiver',
      title: 'หน่วยที่ 6: การดูแลระยะยาว สิทธิ และผู้ดูแล (Caregiver)',
      keywords: [
        'หน่วยที่ 6', 'หน่วย6', 'ระยะยาว', 'ltc', 'สิทธิ', 'เบี้ยยังชีพ', 'บัตรทอง',
        'ผู้ดูแล', 'caregiver', 'หมดไฟ', 'burnout', 'เครียด', 'barthel', 'กองทุนผู้สูงอายุ',
        'กายอุปกรณ์', 'พักผ่อน', 'respite'
      ],
      answer:
        'สาระสำคัญหน่วยที่ 6 (การดูแลระยะยาว สิทธิ และผู้ดูแล):\n' +
        '• สิทธิและระบบดูแล: สิทธิบัตรทอง (สปสช. 1330), ตรวจคัดกรองประจำปี, ระบบ LTC ในชุมชน (ประเมิน Barthel ADL และวาง Care Plan ร่วมกับ Care Manager), เบี้ยยังชีพ และกู้ยืมกายอุปกรณ์จากกองทุนผู้สูงอายุ\n' +
        '• การดูแลผู้ดูแล: แบ่งเวรกับครอบครัวหรือใช้บริการดูแลชั่วคราว (Respite Care) สังเกตอาการหมดไฟ (นอนไม่หลับ หงุดหงิดง่าย ร้องไห้บ่อย) และโทรปรึกษาสายด่วนสุขภาพจิต 1323 ได้',
      link: { label: 'อ่านหน่วยที่ 6 เพิ่มเติม', href: 'lessons.html#unit-6' }
    },
    {
      id: 'hotlines',
      title: 'สายด่วนฉุกเฉินและช่องทางช่วยเหลือ',
      keywords: [
        'สายด่วน', 'เบอร์โทร', 'โทร', 'ฉุกเฉิน', '1669', '1300', '1323', '1330',
        'สปสช', 'ช่วยเหลือสังคม', 'แพทย์ฉุกเฉิน', 'ติดต่อ'
      ],
      answer:
        'หมายเลขสายด่วนสำคัญบนหน้าเอกสารเสริม:\n' +
        '• 1669 — สถาบันการแพทย์ฉุกเฉินแห่งชาติ (หมดสติ เจ็บหน้าอก แขนขาอ่อนแรง หกล้มรุนแรง)\n' +
        '• 1300 — ศูนย์ช่วยเหลือสังคม (ผู้สูงอายุยากไร้/ถูกทอดทิ้ง)\n' +
        '• 1323 — สายด่วนสุขภาพจิต (ปรึกษาความเครียด/ภาวะหมดไฟของผู้ดูแล)\n' +
        '• 1330 — สายด่วน สปสช. (สอบถามสิทธิบัตรทองและการส่งต่อรักษา)',
      link: { label: 'ดูหน้าสายด่วนและเอกสารเสริม', href: 'resources.html' }
    },
    {
      id: 'emergency-action',
      title: 'หลัก F.A.S.T. และวิธีปฏิบัติเมื่อผู้สูงอายุหกล้ม',
      keywords: [
        'fast', 'f.a.s.t', 'หลอดเลือดสมอง', 'สโตรก', 'หน้าเบี้ยว', 'พูดไม่ชัด',
        'อ่อนแรง', 'ถ้าล้ม', 'หกล้มต้องทำไง', 'ปฐมพยาบาล', 'อุ้ม', 'ศีรษะกระแทก'
      ],
      answer:
        'แนวทางรับมือเหตุฉุกเฉินบนหน้าเอกสารเสริม:\n' +
        '• สังเกตโรคหลอดเลือดสมอง (F.A.S.T.): Face (หน้าเบี้ยว) • Arm (แขนขาอ่อนแรง) • Speech (พูดไม่ชัด) • Time (รีบส่งโรงพยาบาลหรือโทร 1669 ทันที)\n' +
        '• เมื่อผู้สูงอายุหกล้ม: ตั้งสติ อย่าเพิ่งรีบอุ้มหรือดึงลุกทันที ตรวจความรู้สึกตัวและจุดเจ็บ หากศีรษะกระแทก หมดสติ หรือปวดสะโพก/หลังมาก ให้ประคองอยู่นิ่ง ๆ ห่มผ้าให้อบอุ่นแล้วโทร 1669',
      link: { label: 'อ่านรายละเอียดในหน้าเอกสารเสริม', href: 'resources.html' }
    },
    {
      id: 'assessment-tools',
      title: 'แบบทดสอบ เช็กลิสต์ และเอกสารเสริม',
      keywords: [
        'แบบทดสอบ', 'ควิซ', 'quiz', 'เช็กลิสต์', 'checklist', 'คะแนน', 'เฉลย',
        'สมุดบันทึกสุขภาพ', 'blue book', '2q', '9q', 'แบบประเมิน', 'qr code', 'qrcode', 'คิวอาร์',
        'ปรับตัวอักษร', 'ขนาดตัวอักษร', 'ตัวอักษรเล็ก', 'ตัวอักษรใหญ่'
      ],
      answer:
        'เครื่องมือและเอกสารเสริมภายในเว็บไซต์นี้:\n' +
        '• เช็กลิสต์ป้องกันการหกล้ม 12 รายการ พร้อมแถบคะแนนและปุ่มพิมพ์\n' +
        '• แบบทดสอบความรู้ 8 ข้อ พร้อมตรวจคะแนนและคำอธิบายเฉลยทันที\n' +
        '• เอกสารแนะนำ: สมุดบันทึกสุขภาพผู้สูงอายุ (Blue Book), คู่มือ LTC, แบบคัดกรอง 2Q/9Q\n' +
        '• การใช้งานเว็บ: ปรับขนาดตัวอักษรได้ที่มุมขวาบน (ก- / ก / ก+) และสแกน QR Code ได้ที่หน้าหลัก',
      link: { label: 'ไปที่หน้าแบบทดสอบ & เช็กลิสต์', href: 'assessment.html' }
    }
  ];

  const GREETING_RE = /^(สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|ทักทาย|hello|hi|hey|เริ่มต้น|ช่วยอะไรได้|ถามหน่อย)/i;
  const THANKS_RE = /^(ขอบคุณ|ขอบใจ|โอเค|ok|เข้าใจแล้ว|เยี่ยม)/i;

  function normalizeText(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[\s\u200b.,!?()\[\]"'“”‘’:/\\\-–—]+/g, ' ')
      .trim();
  }

  function findAnswer(queryRaw) {
    const cleaned = normalizeText(queryRaw);
    if (!cleaned) {
      return {
        matched: false,
        text: 'กรุณาพิมพ์คำถามเกี่ยวกับเนื้อหารายวิชา การดูแลสุขภาพผู้สูงอายุ หรือเลือกหัวข้อด่วนด้านล่างครับ',
        link: null
      };
    }

    if (GREETING_RE.test(cleaned)) {
      return {
        matched: true,
        text:
          'สวัสดีครับ! ผมคือผู้ช่วยถาม-ตอบแบบ Offline ประจำเว็บไซต์รายวิชา "การดูแลสุขภาพผู้สูงอายุ"\n' +
          'สามารถถามได้เฉพาะเนื้อหาภายในเว็บไซต์ เช่น บทเรียนทั้ง 6 หน่วย เช็กลิสต์ป้องกันการหกล้ม หลักใช้ยา 5 ถูก หรือสายด่วนฉุกเฉินครับ',
        link: null
      };
    }

    if (THANKS_RE.test(cleaned)) {
      return {
        matched: true,
        text: 'ยินดีครับ หากมีคำถามเพิ่มเติมเกี่ยวกับบทเรียนหรือแนวทางดูแลผู้สูงอายุในเว็บไซต์ สามารถถามได้ตลอดเลยนะครับ',
        link: null
      };
    }

    const compact = cleaned.replace(/\s+/g, '');
    let bestItem = null;
    let bestScore = 0;

    KNOWLEDGE_BASE.forEach((item) => {
      let score = 0;
      item.keywords.forEach((kw) => {
        const kwNorm = normalizeText(kw);
        const kwCompact = kwNorm.replace(/\s+/g, '');
        if (!kwCompact) return;
        const matched = kwCompact.length <= 2
          ? new RegExp('(?:^|\\s)' + kwCompact.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:\\s|$)').test(cleaned)
          : (cleaned.includes(kwNorm) || compact.includes(kwCompact));
        if (matched) {
          // Longer, more specific Thai phrases weigh slightly more
          score += kwCompact.length >= 5 ? 3 : 2;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    });

    if (bestItem && bestScore >= 2) {
      return {
        matched: true,
        title: bestItem.title,
        text: bestItem.answer,
        link: bestItem.link
      };
    }

    return {
      matched: false,
      text:
        'ขออภัยครับ แชตบอตนี้ตอบได้เฉพาะข้อมูลที่มีอยู่ในเว็บไซต์ "การดูแลสุขภาพผู้สูงอายุ" เท่านั้น (ไม่รองรับคำถามนอกรายวิชาหรือการวินิจฉัยโรคเฉพาะบุคคล)\n\n' +
        'ลองถามเกี่ยวกับหัวข้อเหล่านี้ได้เลยครับ:\n' +
        '• สรุปบทเรียน 6 หน่วย / สัญญาณเตือนหน่วยที่ 1\n' +
        '• โภชนาการและออกกำลังกาย (หน่วยที่ 2)\n' +
        '• วิธีป้องกันการหกล้มและจัดบ้าน (หน่วยที่ 3)\n' +
        '• หลักใช้ยา 5 ถูก (หน่วยที่ 4) / สมองเสื่อม (หน่วยที่ 5)\n' +
        '• สิทธิผู้สูงอายุ & Caregiver (หน่วยที่ 6) / สายด่วน 1669 & F.A.S.T.',
      link: { label: 'ค้นหาในคลังบทเรียน', href: 'lessons.html' }
    };
  }

  function createChatbotUI() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('courseChatbotWidget')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'courseChatbotWidget';
    wrapper.className = 'chatbot-widget no-print';

    wrapper.innerHTML =
      '<div id="chatbotPanel" class="chatbot-panel" role="dialog" aria-labelledby="chatbotTitle" aria-hidden="true">' +
        '<div class="chatbot-header">' +
          '<div>' +
            '<strong id="chatbotTitle">ผู้ช่วยถาม-ตอบรายวิชา (Offline)</strong>' +
            '<span class="chatbot-subtitle">ตอบจากเนื้อหาภายในเว็บไซต์เท่านั้น</span>' +
          '</div>' +
          '<button type="button" id="chatbotCloseBtn" class="chatbot-close-btn" aria-label="ปิดหน้าต่างแชต">&times;</button>' +
        '</div>' +
        '<div id="chatbotMessages" class="chatbot-messages" aria-live="polite"></div>' +
        '<div class="chatbot-quick" aria-label="คำถามแนะนำ">' +
          '<button type="button" class="chatbot-chip" data-q="สรุปเนื้อหา 6 หน่วยเรียน">สรุป 6 หน่วยเรียน</button>' +
          '<button type="button" class="chatbot-chip" data-q="วิธีป้องกันการหกล้มในบ้าน">ป้องกันการหกล้ม</button>' +
          '<button type="button" class="chatbot-chip" data-q="หลักใช้ยา 5 ถูก">หลักใช้ยา 5 ถูก</button>' +
          '<button type="button" class="chatbot-chip" data-q="การสื่อสารกับผู้ป่วยสมองเสื่อม">สมองเสื่อม</button>' +
          '<button type="button" class="chatbot-chip" data-q="สายด่วนฉุกเฉินมีเบอร์อะไรบ้าง">สายด่วนฉุกเฉิน</button>' +
          '<button type="button" class="chatbot-chip" data-q="หลัก FAST คืออะไร">หลัก F.A.S.T.</button>' +
        '</div>' +
        '<form id="chatbotForm" class="chatbot-input-row">' +
          '<label for="chatbotInput" class="skip-link">พิมพ์คำถามเกี่ยวกับรายวิชา</label>' +
          '<input type="text" id="chatbotInput" class="chatbot-input" placeholder="ถามเกี่ยวกับบทเรียน, ยา, หกล้ม, สายด่วน..." autocomplete="off">' +
          '<button type="submit" class="chatbot-send-btn">ส่ง</button>' +
        '</form>' +
      '</div>' +
      '<button type="button" id="chatbotToggleBtn" class="chatbot-fab" aria-expanded="false" aria-controls="chatbotPanel">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' +
        '</svg>' +
        '<span>ถาม-ตอบ (Offline)</span>' +
      '</button>';

    document.body.appendChild(wrapper);

    const toggleBtn = document.getElementById('chatbotToggleBtn');
    const closeBtn = document.getElementById('chatbotCloseBtn');
    const panel = document.getElementById('chatbotPanel');
    const messagesEl = document.getElementById('chatbotMessages');
    const formEl = document.getElementById('chatbotForm');
    const inputEl = document.getElementById('chatbotInput');
    const chips = wrapper.querySelectorAll('.chatbot-chip');

    function appendMessage(role, content, title, link) {
      const msg = document.createElement('div');
      msg.className = `chatbot-msg ${role}`;

      if (title) {
        const heading = document.createElement('div');
        heading.className = 'chatbot-msg-title';
        heading.textContent = title;
        msg.appendChild(heading);
      }

      const body = document.createElement('div');
      body.className = 'chatbot-msg-body';
      body.textContent = content;
      msg.appendChild(body);

      if (link && link.href) {
        const a = document.createElement('a');
        a.className = 'chatbot-msg-link';
        a.href = link.href;
        a.textContent = `${link.label} →`;
        msg.appendChild(a);
      }

      messagesEl.appendChild(msg);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    appendMessage(
      'bot',
      'สวัสดีครับ! ถามคำถามเกี่ยวกับเนื้อหารายวิชา "การดูแลสุขภาพผู้สูงอายุ" ได้เลยครับ (ทำงานแบบ Offline จากข้อมูลบนเว็บไซต์นี้เท่านั้น)',
      'ผู้ช่วยรายวิชาพร้อมให้บริการ'
    );

    function setOpen(open) {
      panel.classList.toggle('open', open);
      panel.setAttribute('aria-hidden', String(!open));
      toggleBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        setTimeout(() => inputEl.focus(), 50);
      }
    }

    toggleBtn.addEventListener('click', () => {
      const isOpen = panel.classList.contains('open');
      setOpen(!isOpen);
    });

    closeBtn.addEventListener('click', () => setOpen(false));

    function handleQuery(text) {
      const trimmed = (text || '').trim();
      if (!trimmed) return;
      appendMessage('user', trimmed);
      const reply = findAnswer(trimmed);
      appendMessage('bot', reply.text, reply.title || null, reply.link || null);
    }

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      handleQuery(inputEl.value);
      inputEl.value = '';
    });

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        handleQuery(chip.dataset.q || chip.textContent);
      });
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', createChatbotUI);
    } else {
      createChatbotUI();
    }
  }

  global.CourseChatbot = {
    findAnswer: findAnswer,
    KNOWLEDGE_BASE: KNOWLEDGE_BASE
  };
})(typeof window !== 'undefined' ? window : globalThis);
