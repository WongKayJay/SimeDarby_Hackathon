/**
 * The coach's library: short saving guides it searches and quotes from when it answers.
 * `source` names what each guide draws on. Figures are kept to ones those sources publish.
 * `keywords` are lower-case match terms in every language (Latin terms match at word starts).
 */
import type { Localized } from '../types'

export type ArticleTopic = 'electricity' | 'water' | 'waste'

export interface Article {
  id: string
  topic: ArticleTopic
  minutes: number
  source: string
  keywords: string[]
  title: Localized
  summary: Localized
  points: Localized[]
}

export const ARTICLES: Article[] = [
  // ── Electricity ────────────────────────────────────────────────────────────
  {
    id: 'aircon',
    topic: 'electricity',
    minutes: 3,
    source: 'TNB energy-saving guidance',
    keywords: ['aircon', 'air-con', 'air con', 'ac', 'air conditioner', 'cool', 'temperature', 'degree', 'hot', 'fan', 'penghawa', 'aircond', 'suhu', 'sejuk', 'panas', 'kipas', '空调', '冷气', '温度', '风扇', '热'],
    title: { en: 'Cool smarter with your air-con', ms: 'Guna penghawa dingin dengan bijak', zh: '聪明使用空调' },
    summary: {
      en: 'The air-con is usually the biggest electricity user in a Malaysian home. A few settings make a big difference.',
      ms: 'Penghawa dingin biasanya pengguna elektrik terbesar di rumah. Beberapa tetapan mudah memberi kesan besar.',
      zh: '空调通常是马来西亚家庭最耗电的电器，调整几个设定就能省下不少。',
    },
    points: [
      {
        en: 'Set it to 24–26°C, the range TNB recommends. Every degree cooler makes the compressor work harder.',
        ms: 'Tetapkan pada 24–26°C, julat yang disyorkan TNB. Setiap darjah lebih sejuk membuatkan pemampat bekerja lebih kuat.',
        zh: '设定在 TNB 建议的 24–26°C。每调低一度，压缩机就要更费力。',
      },
      {
        en: 'Run a ceiling or standing fan with it. Moving air feels cooler, so a higher setting stays comfortable.',
        ms: 'Pasang kipas siling atau kipas berdiri bersama. Udara bergerak terasa lebih sejuk, jadi suhu lebih tinggi tetap selesa.',
        zh: '同时开吊扇或立扇。空气流动会感觉更凉，温度调高也依然舒适。',
      },
      {
        en: 'Use the timer or sleep mode so it switches off after you fall asleep.',
        ms: 'Guna pemasa atau mod tidur supaya ia mati selepas anda tertidur.',
        zh: '使用定时或睡眠模式，让空调在您入睡后自动关闭。',
      },
      {
        en: 'Close doors, windows and curtains during the day to keep cool air in and direct sun out.',
        ms: 'Tutup pintu, tingkap dan langsir pada waktu siang supaya udara sejuk kekal di dalam dan cahaya matahari terhalang.',
        zh: '白天关好门窗、拉上窗帘，把冷气留在室内，把阳光挡在外面。',
      },
      {
        en: 'Clean the filter every month and service the unit regularly. A dirty filter cuts airflow and efficiency.',
        ms: 'Bersihkan penapis setiap bulan dan servis unit secara berkala. Penapis kotor mengurangkan aliran udara dan kecekapan.',
        zh: '每月清洗滤网，并定期保养。脏滤网会降低风量和效率。',
      },
    ],
  },
  {
    id: 'standby',
    topic: 'electricity',
    minutes: 2,
    source: 'EcoTrack guide',
    keywords: ['standby', 'switch off', 'plug', 'unplug', 'charger', 'tv', 'socket', 'phantom', 'siap sedia', 'suis', 'palam', 'pengecas', 'televisyen', '待机', '插头', '插座', '充电器', '电视', '关掉'],
    title: { en: 'Stop paying for standby', ms: 'Berhenti bayar untuk mod siap sedia', zh: '别再为待机付电费' },
    summary: {
      en: 'Devices left on standby draw power around the clock. Switching off at the wall is the easiest saving there is.',
      ms: 'Peranti dalam mod siap sedia menggunakan elektrik sepanjang masa. Matikan suis di dinding ialah penjimatan paling mudah.',
      zh: '待机的电器全天候耗电。关掉墙上的插座开关是最简单的省电方法。',
    },
    points: [
      {
        en: 'Switch off at the wall: TV, set-top box, microwave, speakers and game consoles.',
        ms: 'Matikan suis di dinding: TV, dekoder, ketuhar gelombang mikro, pembesar suara dan konsol permainan.',
        zh: '关掉墙上开关：电视、机顶盒、微波炉、音响和游戏机。',
      },
      {
        en: 'Plug your TV corner or desk into a switched power strip, so one flick turns everything off.',
        ms: 'Sambungkan sudut TV atau meja kerja ke soket berbilang bersuis, jadi satu petikan mematikan semuanya.',
        zh: '把电视区或书桌的电器接在带开关的排插上，一按就全部关闭。',
      },
      {
        en: 'Unplug chargers once phones and laptops are full.',
        ms: 'Cabut pengecas sebaik telefon dan komputer riba penuh.',
        zh: '手机和笔电充满后就拔掉充电器。',
      },
      {
        en: 'Shut the computer down fully at night instead of leaving it asleep.',
        ms: 'Tutup komputer sepenuhnya pada waktu malam, bukan sekadar mod tidur.',
        zh: '晚上把电脑完全关机，而不是让它休眠。',
      },
    ],
  },
  {
    id: 'fridge',
    topic: 'electricity',
    minutes: 2,
    source: 'EcoTrack guide',
    keywords: ['fridge', 'refrigerator', 'freezer', 'peti sejuk', 'peti ais', 'penyejuk beku', '冰箱', '冷冻'],
    title: { en: 'Keep your fridge efficient', ms: 'Pastikan peti sejuk cekap', zh: '让冰箱更省电' },
    summary: {
      en: 'The fridge runs 24 hours a day, so small fixes add up over a year.',
      ms: 'Peti sejuk beroperasi 24 jam sehari, jadi pembaikan kecil memberi kesan besar dalam setahun.',
      zh: '冰箱全天运转，小小的调整一年下来就很可观。',
    },
    points: [
      {
        en: 'Set the fridge to 3–5°C and the freezer to about −18°C. Any colder just wastes energy.',
        ms: 'Tetapkan peti sejuk pada 3–5°C dan penyejuk beku kira-kira −18°C. Lebih sejuk hanya membazir tenaga.',
        zh: '冷藏设定在 3–5°C，冷冻约 −18°C。再低只是浪费电。',
      },
      {
        en: 'Let hot food cool before it goes in, and close the door quickly.',
        ms: 'Biarkan makanan panas sejuk dahulu sebelum dimasukkan, dan tutup pintu dengan cepat.',
        zh: '热食放凉后再放进去，开门后尽快关上。',
      },
      {
        en: 'Leave a gap behind and beside the fridge so heat can escape.',
        ms: 'Tinggalkan ruang di belakang dan sisi peti sejuk supaya haba boleh keluar.',
        zh: '冰箱背面和两侧要留空隙，方便散热。',
      },
      {
        en: 'Test the door seal: if a sheet of paper slides out easily when the door is shut, replace the seal.',
        ms: 'Uji getah pintu: jika sehelai kertas mudah ditarik keluar semasa pintu ditutup, gantikan getahnya.',
        zh: '检查门封：关门后若纸张能轻易抽出，就该更换门封条。',
      },
    ],
  },
  {
    id: 'lighting',
    topic: 'electricity',
    minutes: 2,
    source: 'Suruhanjaya Tenaga energy-efficiency labels',
    keywords: ['led', 'light', 'bulb', 'lamp', 'appliance', 'buy', 'label', 'energy label', 'lampu', 'mentol', 'perkakas', 'beli', 'bintang', '灯', '灯泡', '电器', '购买', '标签', '星级'],
    title: { en: 'LED lights and energy-label stars', ms: 'Lampu LED dan bintang label tenaga', zh: 'LED 灯与能效星级' },
    summary: {
      en: 'What you buy sets your electricity use for years. Start with bulbs and the energy label.',
      ms: 'Apa yang anda beli menentukan penggunaan elektrik bertahun-tahun. Mulakan dengan mentol dan label tenaga.',
      zh: '您买的电器决定了未来多年的用电量。先从灯泡和能效标签开始。',
    },
    points: [
      {
        en: 'Swap old bulbs for LEDs. They use about 75–80% less electricity than incandescent bulbs and last many times longer.',
        ms: 'Tukar mentol lama kepada LED. Ia guna kira-kira 75–80% kurang elektrik berbanding mentol pijar dan tahan jauh lebih lama.',
        zh: '把旧灯泡换成 LED，比白炽灯省电约 75–80%，寿命也长得多。',
      },
      {
        en: 'Open the blinds and use daylight before switching lights on.',
        ms: 'Buka bidai dan guna cahaya siang sebelum menghidupkan lampu.',
        zh: '先拉开百叶窗利用自然光，再考虑开灯。',
      },
      {
        en: 'When buying an air-con, fridge, TV or washing machine, check the Suruhanjaya Tenaga star label. More stars means lower running costs.',
        ms: 'Semasa membeli penghawa dingin, peti sejuk, TV atau mesin basuh, semak label bintang Suruhanjaya Tenaga. Lebih banyak bintang, lebih rendah kos operasi.',
        zh: '购买空调、冰箱、电视或洗衣机时，查看能源委员会（Suruhanjaya Tenaga）的星级标签。星越多，运行成本越低。',
      },
      {
        en: 'Pick the right size. An oversized air-con costs more to buy and uses more power.',
        ms: 'Pilih saiz yang sesuai. Penghawa dingin terlalu besar lebih mahal dan guna lebih banyak elektrik.',
        zh: '选择合适的尺寸。匹数过大的空调更贵，也更耗电。',
      },
    ],
  },
  {
    id: 'laundry-heater',
    topic: 'electricity',
    minutes: 2,
    source: 'EcoTrack guide',
    keywords: ['water heater', 'heater', 'hot water', 'laundry', 'dryer', 'iron', 'washing machine', 'pemanas', 'air panas', 'dobi', 'pengering', 'seterika', 'mesin basuh', '热水器', '热水', '洗衣', '烘干', '熨'],
    title: { en: 'Hot water and laundry', ms: 'Air panas dan dobi', zh: '热水与洗衣' },
    summary: {
      en: 'Heating water and drying clothes are easy places to save, especially in our sunny weather.',
      ms: 'Memanaskan air dan mengeringkan pakaian ialah tempat mudah untuk berjimat, lebih-lebih lagi dengan cuaca cerah kita.',
      zh: '烧热水和烘干衣物是很容易省电的地方，何况我们阳光充足。',
    },
    points: [
      {
        en: 'Switch the water heater on only just before showering, or fit a timer.',
        ms: 'Hidupkan pemanas air hanya sebelum mandi, atau pasang pemasa.',
        zh: '只在洗澡前打开热水器，或加装定时器。',
      },
      {
        en: 'Wash clothes in cold water. Most detergents work well at room temperature.',
        ms: 'Basuh pakaian dengan air sejuk. Kebanyakan detergen berkesan pada suhu bilik.',
        zh: '用冷水洗衣。大多数洗衣剂在常温下效果就很好。',
      },
      {
        en: 'Dry clothes in the sun or on a rack instead of using the dryer.',
        ms: 'Jemur pakaian di bawah matahari atau di rak, bukan dengan pengering.',
        zh: '在阳光下或晾衣架上晾干，不用烘干机。',
      },
      {
        en: 'Iron in one batch so the iron isn’t heated up again and again.',
        ms: 'Seterika sekali gus supaya seterika tidak dipanaskan berulang kali.',
        zh: '集中一次熨衣，避免熨斗反复加热。',
      },
    ],
  },

  // ── Water ──────────────────────────────────────────────────────────────────
  {
    id: 'leaks',
    topic: 'water',
    minutes: 3,
    source: 'Air Selangor Hydro Hub',
    keywords: ['leak', 'drip', 'meter', 'toilet', 'cistern', 'pipe', 'bocor', 'kebocoran', 'menitis', 'tandas', 'tangki', 'paip', '漏', '滴水', '水表', '马桶', '水箱', '水管'],
    title: { en: 'Find hidden leaks in 30 minutes', ms: 'Cari kebocoran tersembunyi dalam 30 minit', zh: '30 分钟找出隐藏漏水' },
    summary: {
      en: 'A leak can quietly add hundreds of litres a day. Your water meter can tell you.',
      ms: 'Kebocoran boleh menambah ratusan liter sehari tanpa disedari. Meter air anda boleh memberitahu.',
      zh: '漏水每天可能悄悄多耗上百升，水表就能告诉您。',
    },
    points: [
      {
        en: 'Meter test: turn off every tap and appliance, note the meter reading, wait 30 minutes without using water, then check again. If it moved, there’s a leak.',
        ms: 'Ujian meter: tutup semua paip dan perkakas, catat bacaan meter, tunggu 30 minit tanpa guna air, kemudian semak semula. Jika berubah, ada kebocoran.',
        zh: '水表测试：关掉所有水龙头和用水电器，记下读数，30 分钟内不用水，再看一次。读数变了就是有漏水。',
      },
      {
        en: 'Toilet test: add a few drops of food colouring to the cistern. If colour shows in the bowl within 15 minutes without flushing, the flapper is leaking.',
        ms: 'Ujian tandas: titiskan pewarna makanan ke dalam tangki. Jika warna muncul dalam mangkuk dalam 15 minit tanpa mengepam, injap bocor.',
        zh: '马桶测试：在水箱里滴几滴食用色素。15 分钟内没冲水而马桶里出现颜色，就是止水阀漏水。',
      },
      {
        en: 'A tap dripping once a second wastes thousands of litres a year. A new washer costs a few ringgit.',
        ms: 'Paip yang menitis setiap saat membazir ribuan liter setahun. Sesendal baharu hanya berharga beberapa ringgit.',
        zh: '每秒滴一滴的水龙头，一年浪费数千升水。换个垫圈只需几令吉。',
      },
      {
        en: 'Report leaks in common areas or at your meter through Services so the township team can fix them.',
        ms: 'Laporkan kebocoran di kawasan bersama atau di meter melalui Khidmat supaya pasukan perbandaran boleh membaikinya.',
        zh: '公共区域或水表处的漏水，请通过“服务”报告，由社区团队处理。',
      },
    ],
  },
  {
    id: 'bathroom',
    topic: 'water',
    minutes: 2,
    source: 'SPAN · 160 litres per person a day',
    keywords: ['shower', 'bath', 'brush', 'teeth', 'flush', 'showerhead', 'aerator', 'thimble', 'mandi', 'gosok gigi', 'pam', 'kepala pancuran', '淋浴', '洗澡', '刷牙', '冲水', '花洒', '起泡器'],
    title: { en: 'Use less water in the bathroom', ms: 'Kurangkan air di bilik mandi', zh: '浴室省水' },
    summary: {
      en: 'Most household water goes down the bathroom drain. SPAN recommends about 160 litres per person a day.',
      ms: 'Kebanyakan air isi rumah digunakan di bilik mandi. SPAN mengesyorkan kira-kira 160 liter seorang sehari.',
      zh: '家中大部分用水都在浴室。SPAN 建议每人每天约 160 升。',
    },
    points: [
      {
        en: 'Keep showers to about 5 minutes. One song is a handy timer.',
        ms: 'Mandi dalam kira-kira 5 minit. Satu lagu ialah pemasa yang mudah.',
        zh: '淋浴控制在 5 分钟左右，一首歌的时间刚好。',
      },
      {
        en: 'Turn the tap off while brushing your teeth, shaving or soaping up.',
        ms: 'Tutup paip semasa memberus gigi, bercukur atau bersabun.',
        zh: '刷牙、刮胡子或抹肥皂时关上水龙头。',
      },
      {
        en: 'Fit a low-flow showerhead or tap aerator (water thimble). They cut flow without feeling weaker.',
        ms: 'Pasang kepala pancuran aliran rendah atau pengudara paip (bidal air). Aliran berkurang tanpa terasa lemah.',
        zh: '安装低流量花洒或水龙头起泡器（节水嘴），水量减少但感觉不变弱。',
      },
      {
        en: 'Use the half-flush button on dual-flush toilets whenever you can.',
        ms: 'Guna butang separuh pam pada tandas dwi-pam bila boleh.',
        zh: '双档马桶尽量使用小冲水键。',
      },
    ],
  },
  {
    id: 'kitchen-water',
    topic: 'water',
    minutes: 2,
    source: 'EcoTrack guide',
    keywords: ['dish', 'dishes', 'kitchen', 'rice', 'wash', 'thaw', 'sink', 'pinggan', 'dapur', 'beras', 'basuh', 'sinki', '洗碗', '厨房', '洗米', '解冻', '水槽'],
    title: { en: 'Save water in the kitchen', ms: 'Jimat air di dapur', zh: '厨房省水' },
    summary: {
      en: 'Kitchen habits are easy to change and add up quickly in a busy home.',
      ms: 'Tabiat di dapur mudah diubah dan cepat memberi kesan di rumah yang sibuk.',
      zh: '厨房习惯很容易改变，在忙碌的家庭里效果累积得很快。',
    },
    points: [
      {
        en: 'Wash dishes in a filled basin rather than under a running tap.',
        ms: 'Basuh pinggan dalam besen berisi air, bukan di bawah paip yang terbuka.',
        zh: '在装满水的盆里洗碗，而不是开着水龙头冲。',
      },
      {
        en: 'Soak pots and pans first so they need less scrubbing and rinsing.',
        ms: 'Rendam periuk dan kuali dahulu supaya kurang menyental dan membilas.',
        zh: '锅具先浸泡，减少刷洗和冲水。',
      },
      {
        en: 'Reuse rice-washing and vegetable rinse water for your plants.',
        ms: 'Guna semula air basuhan beras dan sayur untuk menyiram pokok.',
        zh: '洗米水和洗菜水可以拿来浇花。',
      },
      {
        en: 'Thaw frozen food in the fridge overnight, not under running water.',
        ms: 'Nyahbeku makanan dalam peti sejuk semalaman, bukan di bawah air paip.',
        zh: '冷冻食品放冷藏室过夜解冻，不要用流水冲。',
      },
    ],
  },
  {
    id: 'garden-car',
    topic: 'water',
    minutes: 2,
    source: 'EcoTrack guide',
    keywords: ['garden', 'plant', 'car', 'hose', 'porch', 'rainwater', 'rain', 'water plants', 'kebun', 'pokok', 'kereta', 'hos', 'anjung', 'air hujan', '花园', '植物', '浇花', '洗车', '水管', '雨水'],
    title: { en: 'Garden and car washing', ms: 'Taman dan cuci kereta', zh: '花园与洗车' },
    summary: {
      en: 'Outdoor use is where landed homes see big water spikes. Small swaps keep it in check.',
      ms: 'Penggunaan di luar rumah ialah punca lonjakan air bagi rumah bertanah. Perubahan kecil membantu.',
      zh: '户外用水是有地住宅用水暴增的主因，小改变就能控制。',
    },
    points: [
      {
        en: 'Water plants in the early morning or evening so less evaporates.',
        ms: 'Siram pokok pada awal pagi atau petang supaya kurang air tersejat.',
        zh: '清晨或傍晚浇花，减少蒸发。',
      },
      {
        en: 'Wash the car with a bucket and cloth, not a running hose.',
        ms: 'Cuci kereta dengan baldi dan kain, bukan hos yang terbuka.',
        zh: '用水桶和抹布洗车，不要一直开着水管冲。',
      },
      {
        en: 'Collect rainwater in a covered tank for plants and the porch. Keep it covered so mosquitoes can’t breed.',
        ms: 'Tadah air hujan dalam tangki bertutup untuk pokok dan anjung. Pastikan bertutup supaya nyamuk tidak membiak.',
        zh: '用有盖水桶收集雨水浇花、洗门廊。一定要加盖，防止蚊子滋生。',
      },
      {
        en: 'Sweep the porch and driveway instead of hosing them down.',
        ms: 'Sapu anjung dan laluan masuk, bukan menyemburnya dengan hos.',
        zh: '用扫帚清扫门廊和车道，不用水冲。',
      },
    ],
  },

  // ── Waste ──────────────────────────────────────────────────────────────────
  {
    id: 'recycle-right',
    topic: 'waste',
    minutes: 2,
    source: 'SWCorp guidance',
    keywords: ['recycl', 'rinse', 'sort', 'separate', 'bin', 'box', 'cans', 'bottle', 'paper', 'kitar', 'bilas', 'asing', 'tong', 'kotak', 'tin', 'botol', 'kertas', '回收', '分类', '冲洗', '纸箱', '罐', '瓶', '纸'],
    title: { en: 'Recycle right: clean, dry, sorted', ms: 'Kitar semula dengan betul: bersih, kering, diasing', zh: '正确回收：干净、干燥、分类' },
    summary: {
      en: 'Dirty or mixed items can spoil a whole batch of recycling. Malaysia’s recycling rate was 37.9% in 2024, just short of the 40% target.',
      ms: 'Barang kotor atau bercampur boleh merosakkan satu kelompok kitar semula. Kadar kitar semula Malaysia ialah 37.9% pada 2024, sedikit di bawah sasaran 40%.',
      zh: '脏污或混杂的物品会毁掉整批回收物。马来西亚 2024 年回收率为 37.9%，略低于 40% 的目标。',
    },
    points: [
      {
        en: 'Rinse food and drink containers and let them dry before you deposit them.',
        ms: 'Bilas bekas makanan dan minuman serta biarkan kering sebelum deposit.',
        zh: '食品和饮料容器冲洗晾干后再投放。',
      },
      {
        en: 'Flatten boxes and crush cans and bottles so more fits in each bin.',
        ms: 'Leperkan kotak dan kemekkan tin serta botol supaya lebih banyak muat dalam tong.',
        zh: '压平纸箱、压扁罐子和瓶子，每个回收箱能装更多。',
      },
      {
        en: 'Keep paper dry and separate. Greasy food boxes and used tissues can’t be recycled.',
        ms: 'Pastikan kertas kering dan diasingkan. Kotak makanan berminyak dan tisu terpakai tidak boleh dikitar semula.',
        zh: '纸类保持干燥并单独放。沾油的餐盒和用过的纸巾不能回收。',
      },
      {
        en: 'When in doubt, leave it out. One wrong item can contaminate a whole bag.',
        ms: 'Jika ragu-ragu, jangan masukkan. Satu barang salah boleh mencemarkan seluruh beg.',
        zh: '不确定就别放。一件错误物品可能污染整袋回收物。',
      },
    ],
  },
  {
    id: 'food-waste',
    topic: 'waste',
    minutes: 3,
    source: 'SWCorp household waste data',
    keywords: ['food', 'leftover', 'expiry', 'grocery', 'meal', 'shopping', 'makanan', 'lebihan', 'luput', 'barang dapur', 'belanja', '食物', '剩菜', '过期', '杂货', '购物', '厨余'],
    title: { en: 'Cut food waste at home', ms: 'Kurangkan sisa makanan di rumah', zh: '减少家中厨余' },
    summary: {
      en: 'Food is the biggest part of Malaysian household waste: about 30.6%, according to SWCorp.',
      ms: 'Makanan ialah komponen terbesar sisa isi rumah di Malaysia: kira-kira 30.6%, menurut SWCorp.',
      zh: '根据 SWCorp，食物是马来西亚家庭垃圾的最大来源，约占 30.6%。',
    },
    points: [
      {
        en: 'Plan meals and write a list before going to the pasar or supermarket.',
        ms: 'Rancang menu dan tulis senarai sebelum ke pasar atau pasar raya.',
        zh: '去巴刹或超市前先规划餐点、写好清单。',
      },
      {
        en: 'Put new groceries behind older ones so older food gets used first.',
        ms: 'Letak barang baharu di belakang barang lama supaya yang lama digunakan dahulu.',
        zh: '新买的食材放在旧的后面，先用旧的。',
      },
      {
        en: 'Cook the right portions and turn leftovers into tomorrow’s lunch.',
        ms: 'Masak secukupnya dan jadikan lebihan sebagai makan tengah hari esok.',
        zh: '按需烹煮，剩菜变成明天的午餐。',
      },
      {
        en: '“Use by” is about safety; “best before” is about quality. Food past its best-before date is often still fine.',
        ms: '“Guna sebelum” berkaitan keselamatan; “terbaik sebelum” berkaitan kualiti. Makanan melepasi tarikh terbaik sebelum selalunya masih elok.',
        zh: '“此日期前食用”关乎安全，“最佳食用期”关乎品质。过了最佳食用期的食物往往仍可食用。',
      },
    ],
  },
  {
    id: 'compost',
    topic: 'waste',
    minutes: 3,
    source: 'EcoTrack guide',
    keywords: ['compost', 'scraps', 'peel', 'soil', 'takakura', 'bokashi', 'kompos', 'sisa dapur', 'kulit', 'tanah', '堆肥', '果皮', '泥土', '厨余'],
    title: { en: 'Start composting at home', ms: 'Mula membuat kompos di rumah', zh: '在家开始堆肥' },
    summary: {
      en: 'Composting turns kitchen scraps into rich soil and keeps them out of landfill. It works on a balcony too.',
      ms: 'Kompos menukar sisa dapur menjadi tanah subur dan mengelakkannya ke tapak pelupusan. Boleh dibuat di balkoni juga.',
      zh: '堆肥把厨余变成肥沃的土壤，不必送去填埋场。阳台也能做。',
    },
    points: [
      {
        en: 'Mix “greens” (fruit and vegetable scraps, coffee grounds) with “browns” (dry leaves, shredded cardboard), about one part green to two parts brown.',
        ms: 'Campurkan bahan “hijau” (sisa buah dan sayur, serbuk kopi) dengan bahan “perang” (daun kering, kadbod dicarik), kira-kira satu bahagian hijau kepada dua bahagian perang.',
        zh: '把“绿料”（果皮菜叶、咖啡渣）和“褐料”（枯叶、碎纸板）按约一比二混合。',
      },
      {
        en: 'Leave out meat, fish, dairy and oily food in an open heap. For small spaces, a Takakura basket or bokashi bin works well.',
        ms: 'Jangan masukkan daging, ikan, tenusu dan makanan berminyak dalam longgokan terbuka. Untuk ruang kecil, bakul Takakura atau tong bokashi sesuai.',
        zh: '开放式堆肥不要放肉、鱼、奶制品和油腻食物。空间小的话，可用高仓（Takakura）篮或 bokashi 桶。',
      },
      {
        en: 'Keep it as damp as a wrung-out sponge and turn it once a week.',
        ms: 'Pastikan kelembapannya seperti span yang diperah dan gaulkan seminggu sekali.',
        zh: '保持像拧干的海绵那样湿润，每周翻动一次。',
      },
      {
        en: 'It’s ready in about 2–3 months, when it’s dark and crumbly. The Composting Club in Community can help you start.',
        ms: 'Ia siap dalam kira-kira 2–3 bulan, apabila gelap dan rapuh. Kelab Kompos di Komuniti boleh bantu anda bermula.',
        zh: '约 2–3 个月后变得深色松散就完成了。社区里的堆肥俱乐部可以帮您入门。',
      },
    ],
  },
  {
    id: 'plastic',
    topic: 'waste',
    minutes: 2,
    source: 'SWCorp household waste data',
    keywords: ['plastic', 'bag', 'straw', 'single-use', 'takeaway', 'tapau', 'container', 'bottle', 'reusable', 'plastik', 'beg', 'straw', 'pakai buang', 'bekas', 'botol', '塑料', '袋', '吸管', '一次性', '打包', '外卖', '容器'],
    title: { en: 'Cut single-use plastic', ms: 'Kurangkan plastik pakai buang', zh: '减少一次性塑料' },
    summary: {
      en: 'Plastic is the second-largest part of household waste after food, at about 21.9% (SWCorp).',
      ms: 'Plastik ialah komponen kedua terbesar sisa isi rumah selepas makanan, kira-kira 21.9% (SWCorp).',
      zh: '塑料是仅次于食物的第二大家庭垃圾，约占 21.9%（SWCorp）。',
    },
    points: [
      {
        en: 'Keep a foldable bag in your car and your everyday bag.',
        ms: 'Simpan beg lipat dalam kereta dan beg harian anda.',
        zh: '在车里和随身包里放一个折叠购物袋。',
      },
      {
        en: 'Bring your own container and cup when you tapau food and drinks.',
        ms: 'Bawa bekas dan cawan sendiri semasa tapau makanan dan minuman.',
        zh: '打包食物和饮料时自带容器和杯子。',
      },
      {
        en: 'Carry a reusable bottle and refill it instead of buying bottled water.',
        ms: 'Bawa botol guna semula dan isi semula, bukan membeli air botol.',
        zh: '随身带可重复使用的水瓶，不买瓶装水。',
      },
      {
        en: 'Untick straws and plastic cutlery when you order delivery.',
        ms: 'Nyahtanda straw dan sudu garpu plastik semasa memesan penghantaran.',
        zh: '点外卖时取消勾选吸管和塑料餐具。',
      },
    ],
  },
  {
    id: 'ewaste-oil',
    topic: 'waste',
    minutes: 2,
    source: 'EcoTrack guide',
    keywords: ['e-waste', 'ewaste', 'electronic', 'phone', 'battery', 'batteries', 'oil', 'cooking oil', 'e-sisa', 'elektronik', 'telefon', 'bateri', 'minyak', '电子', '手机', '电池', '食用油', '废油'],
    title: { en: 'Old electronics and cooking oil', ms: 'Elektronik lama dan minyak masak', zh: '旧电器与废食用油' },
    summary: {
      en: 'Some waste needs its own drop-off. It also earns the most points in EcoTrack.',
      ms: 'Sesetengah sisa memerlukan tempat deposit khas. Ia juga memberi mata paling banyak dalam EcoTrack.',
      zh: '有些垃圾需要专门投放，在 EcoTrack 里积分也最高。',
    },
    points: [
      {
        en: 'Never pour used cooking oil down the sink. It hardens in pipes and blocks drains. Cool it, strain it into a bottle and deposit it (25 pts/kg).',
        ms: 'Jangan tuang minyak masak terpakai ke sinki. Ia mengeras dalam paip dan menyumbat longkang. Sejukkan, tapis ke dalam botol dan deposit (25 mata/kg).',
        zh: '千万别把废食用油倒进水槽，它会在管道里凝固造成堵塞。放凉后过滤装瓶再投放（每公斤 25 积分）。',
      },
      {
        en: 'Phones, chargers, batteries and small appliances contain hazardous materials. Keep them out of the general bin (30 pts/kg as e-waste).',
        ms: 'Telefon, pengecas, bateri dan perkakas kecil mengandungi bahan berbahaya. Jangan buang dalam tong am (30 mata/kg sebagai e-sisa).',
        zh: '手机、充电器、电池和小家电含有害物质，别丢进一般垃圾桶（电子废物每公斤 30 积分）。',
      },
      {
        en: 'Wipe your personal data and remove batteries where you can before dropping devices off.',
        ms: 'Padam data peribadi dan keluarkan bateri jika boleh sebelum menghantar peranti.',
        zh: '投放前清除个人资料，并尽量取出电池。',
      },
      {
        en: 'Watch Announcements for e-waste collection days at the community centre.',
        ms: 'Pantau Pengumuman untuk hari kutipan e-sisa di pusat komuniti.',
        zh: '留意“公告”中社区中心的电子废物回收日。',
      },
    ],
  },
]

export const articleById = (id: string) => ARTICLES.find((a) => a.id === id)

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Latin keywords match at the start of a word ("recycl" → "recycling"); very short ones ("ac", "car")
 * must be the whole word, so "carry" or "account" don't match. CJK keywords match anywhere.
 */
function matches(query: string, keyword: string) {
  if (!/^[\x00-\x7f]+$/.test(keyword)) return query.includes(keyword)
  const tail = keyword.length <= 3 ? 's?($|[^a-z])' : ''
  return new RegExp(`(^|[^a-z])${escape(keyword)}${tail}`, 'i').test(query)
}

/** Rank guides by how many of their keywords appear in the question. Longer terms count more. */
export function searchArticles(text: string, limit = 2): Article[] {
  const q = text.toLowerCase()
  return ARTICLES.map((a) => ({
    a,
    score: a.keywords.reduce((s, k) => s + (matches(q, k) ? (k.length > 4 ? 2 : 1) : 0), 0),
  }))
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((r) => r.a)
}
