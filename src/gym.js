// Stable movement ids and bilingual cues. The equipment drawing is a category
// pictogram, not an anatomical demonstration of a movement.
export const groups = {
  chest: ['Göğüs', 'Chest'],
  back: ['Sırt', 'Back'],
  shoulders: ['Omuz', 'Shoulders'],
  arms: ['Kol', 'Arms'],
  legs: ['Bacak', 'Legs'],
  glutes: ['Kalça', 'Glutes'],
  core: ['Karın', 'Core'],
  full: ['Tüm vücut', 'Full body'],
  cardio: ['Kardiyo', 'Cardio'],
}
export const tracks = {
  load: ['kg ve tekrar', 'kg and reps'],
  reps: ['Tekrar', 'Reps'],
  time: ['Süre ve mesafe', 'Time and distance'],
}
export const extras = {}
function block(group, gearTR, gearEN, art, rows, track = 'load') {
  for (const line of rows.trim().split('\n')) {
    const [id, tr, en, tipTR, tipEN] = line.split('|')
    if (!tipEN || Object.hasOwn(extras, id)) throw Error('Invalid exercise: ' + id)
    extras[id] = {
      id,
      group,
      gear: [gearTR || tr, gearEN || en],
      names: [tr, en],
      cue: [tipTR, tipEN],
      art,
      track,
    }
  }
}
block(
  'chest',
  '',
  '',
  'machine',
  `
chestPress|Göğüs press makinesi|Chest press machine|Koltuğu tutacaklar göğüs ortasına gelecek şekilde ayarla. İterken sırtını dayalı tut.|Align handles with mid-chest and keep your back on the pad as you press.
inclinePress|Eğimli göğüs press makinesi|Incline chest press machine|Tutuşu üst göğüs hizasına ayarla. Omuzlarını kaldırmadan çapraz yukarı it.|Set handles near your upper chest. Press up and forward without shrugging.
declinePress|Alt göğüs press makinesi|Decline chest press machine|Ayaklarını sabitle. Tutacakları makinenin izinde ileri ve hafif aşağı it.|Plant your feet. Follow the handles forward and slightly downward.
pecDeck|Pec deck · Göğüs açış|Pec deck fly|Dirsekleri hafif bük. Kollarını göğüs önünde birleştirip kontrollü aç.|Keep a soft bend in your elbows. Bring your arms together in front of your chest and return slowly.
isoPress|Bağımsız kollu göğüs press|Iso-lateral chest press|Sırtını desteğe yasla. İki kolu aynı hızda öne doğru it.|Brace your back against the pad and press both arms forward at the same speed.`,
)
block(
  'back',
  '',
  '',
  'pull',
  `
highRow|Yüksek çekiş makinesi|High row machine|Göğsünü desteğe yasla. Dirseklerini aşağı ve geriye doğru çek.|Keep your chest on the pad and draw your elbows down and back.
lowRow|Alçak kürek makinesi|Low row machine|Tutacakları beline çek. Omuzlarını kulaklarına yaklaştırma.|Pull the handles toward your waist and keep shoulders down.
tbar|Destekli T bar kürek|Chest-supported T-bar row|Göğsünü yastığa dayayarak barı gövdene çek ve yavaşça indir.|Rest your chest on the pad. Pull the bar toward your torso and lower slowly.
pullover|Pullover makinesi|Pullover machine|Dirsek desteklerini ayarla. Kollarını belini çukurlaştırmadan aşağı indir.|Adjust the elbow pads and bring your arms down without arching your back.
isoLat|Bağımsız kollu lat çekiş|Iso-lateral pulldown|Uyluk desteğini ayarla. Dirseklerini kaburgalarına doğru indir.|Set the thigh pad and pull elbows toward your sides.
rowPlate|Plakalı kürek makinesi|Plate-loaded row|Göğsünü destekten kaldırmadan tutacakları alt kaburgalarına doğru çek.|Keep your chest supported and draw the handles toward your lower ribs.`,
)
block(
  'shoulders',
  '',
  '',
  'machine',
  `
machineShoulder|Omuz press makinesi|Shoulder press machine|Tutacakları omuz seviyesine ayarla. Sırtını destekten ayırmadan it.|Start with handles at shoulder height. Keep your back supported as you press.
machineRaise|Yana açış makinesi|Lateral raise machine|Pedleri üst kollarına yerleştir. Dirseklerini omuz hizasına kadar kaldır.|Position the pads at your upper arms and raise the elbows to shoulder height.
reverseFly|Ters pec deck|Reverse pec deck|Göğsün destekli olsun. Dirseklerini hafif bükerek kollarını yana aç.|Face the chest pad. Open your arms with elbows slightly bent.
shrugMachine|Omuz silkme makinesi|Shrug machine|Kolların düzken omuzlarını yukarı kaldır ve çevirmeden geri indir.|With arms straight, lift the shoulders and lower them without rolling.`,
)
block(
  'arms',
  '',
  '',
  'machine',
  `
preacherMachine|Scott curl makinesi|Preacher curl machine|Üst kollarını pede yasla. Dirseklerin makinenin dönüş eksenine yakın olsun.|Support your upper arms on the pad. Align your elbows with the pivot and curl.
tricepsMachine|Triseps açış makinesi|Triceps extension machine|Üst kolunu sabit tut. Dirseğini kontrollü aç ve başlangıca dön.|Keep upper arms still. Straighten your elbows with control and return.
dipMachine|Oturarak dip makinesi|Seated dip machine|Dirseklerini geriye yönlendirerek tutacaklara aşağı doğru bastır.|Point the elbows back and press the handles down with control.
bicepsMachine|Biseps curl makinesi|Biceps curl machine|Bileklerini düz tutarak tutacakları omuzlarına doğru çek.|Curl the handles toward your shoulders while keeping wrists neutral.`,
)
block(
  'legs',
  '',
  '',
  'leg',
  `
legExtension|Bacak açma makinesi|Leg extension|Dizlerini dönüş ekseniyle hizala. Pedi ayak bileğinin üstüne yerleştirip dizlerini aç.|Align knees with the pivot. Position the pad above your ankles and extend your knees.
hackSquat|Hack squat|Hack squat machine|Güvenlik mandallarını kontrol et. Sırtını yastıkta tutarak kontrollü in ve kalk.|Check the safety stops. Keep your back against the pad as you lower and stand.
pendulum|Sarkaç squat|Pendulum squat|Ayaklarını platforma yerleştir. Topukların kalkmadan dizlerini büküp doğrul.|Place your feet on the platform. Bend the knees and rise with heels planted.
beltSquat|Kemerli squat|Belt squat|Kemeri makineye göre bağla. Gövdeni dik tutarak rahat derinlikte çömel.|Secure the belt per machine instructions. Stay upright and squat to a comfortable depth.
horizontalLegs|Yatay bacak press|Horizontal leg press|Dizlerin ayaklarınla aynı yönde kalsın. Kalçanı koltuktan ayırmadan it.|Press along the line of your feet and keep your hips on the seat.
singlePress|Tek bacak press|Single-leg press|Tek taraflı çalışmaya uygun makine kullan. Kalçanı döndürmeden it.|Use a machine suitable for unilateral work. Press without twisting your hips.
seatedLegCurl|Oturarak bacak bükme|Seated leg curl|Üst desteği sabitle. Topuklarını koltuğun altına çek ve yavaşça bırak.|Secure the thigh support. Pull your heels under the seat and release gently.
standingCurl|Ayakta tek bacak bükme|Standing leg curl|Kalçanı sabit tut. Topuğunu geriye çekip kontrollü indir ve taraf değiştir.|Keep hips still. Curl one heel back, lower and switch sides.
innerThigh|İç bacak makinesi|Hip adduction|Rahat bir açıklık seç. Dizlerini merkeze doğru getirip yavaşça aç.|Choose a comfortable starting width. Bring knees together and open slowly.
seatedCalf|Oturarak baldır makinesi|Seated calf raise|Ön ayaklarını platforma yerleştir. Diz pedinin altında topuklarını kaldır ve indir.|Rest the balls of your feet on the platform. Lift and lower your heels under the knee pad.
calfPress|Bacak presinde baldır|Leg press calf raise|Uygun ayak desteğini kullan. Diz açısını sabit tutarak ayak bileklerinden it.|Use a secure foot support. Keep knee angle steady and press through your ankles.
vSquat|V squat makinesi|V-squat machine|Emniyet kilidini kontrol et. Sırtını desteğe yaslayarak diz ve kalçalarını bük.|Check the safety stop. Maintain back contact while bending knees and hips.`,
)
block(
  'glutes',
  '',
  '',
  'leg',
  `
abductor|Dış bacak makinesi|Hip abduction|Sırtını dayayıp dizlerini dışarı aç. Pedleri çarptırmadan geri dön.|Support your back. Open your knees outward and return without letting the pads slam.
glutePress|Kalça itiş makinesi|Glute drive machine|Kemeri kalça hizasına sabitle. Kalçanı kaldırırken belini geriye bükme.|Secure the belt at the hips. Lift your hips without arching your lower back.
kickMachine|Kalça tekme makinesi|Glute kickback machine|Kalçanı karşıya dönük tutarak platformu bir ayağınla geriye it.|Keep the pelvis square as you push the footplate back with one foot.
multiHip|Çok yönlü kalça makinesi|Multi-hip machine|Dönüş eksenini kalçana hizala. Pedi yana doğru kontrollü it.|Align the pivot to your hip. Press the thigh pad out to the side with control.`,
)
block(
  'core',
  '',
  '',
  'machine',
  `
abCrunch|Karın sıkıştırma makinesi|Ab crunch machine|Ayaklarını sabitle. Nefes verirken kaburgalarını kalçana yaklaştır.|Anchor your feet. Exhale and draw your ribs toward your hips.
rotary|Gövde rotasyon makinesi|Rotary torso machine|Desteği ayarla. Gövdeni zorlamadan küçük ve kontrollü bir açıyla dön.|Adjust the support. Use a small, comfortable rotation without forcing the range.
backExt|Bel ekstansiyon makinesi|Back extension machine|Pelvisini sabitle. Gövdeni doğal hizasına getir ve geriye aşırı uzanma.|Secure your pelvis. Return to a neutral upright position without leaning past it.`,
)
block(
  'chest',
  'Kablo istasyonu',
  'Cable station',
  'cable',
  `
crossover|Kablo çapraz açış|Cable crossover|Makaraları göğüs hizasına getir. Hafif bükülü kollarını önde birleştir.|Set pulleys at chest height and bring your slightly bent arms together.
lowFly|Alttan kablo açış|Low to high cable fly|Alt makaralardan başla. Tutacakları üst göğüs hizasına doğru birleştir.|Begin at low pulleys and bring handles together toward your upper chest.
cablePress|Ayakta kablo press|Standing cable press|Bir ayağını öne al. Gövdeni sabit tutarak tutacakları ileri it.|Stagger your feet and press the handles forward without twisting.`,
)
block(
  'back',
  'Kablo istasyonu',
  'Cable station',
  'cable',
  `
straightPull|Düz kol kablo çekiş|Straight-arm pulldown|Üst makaradan barı al. Dirsek açını koruyarak barı uyluğuna indir.|Start at the high pulley. Keep elbows soft as you pull the bar toward your thighs.
unilateralRow|Tek kol kablo kürek|One-arm cable row|Omuzlarını paralel tut. Dirseğini gövdene yakın geriye çek.|Keep your shoulders square and pull one elbow back alongside the body.
closePull|Dar tutuş lat çekiş|Close-grip lat pulldown|Nötr tutacakla dirseklerini aşağı indir. Tutacağı göğsünün üstüne çek.|Use a neutral grip. Pull elbows down and bring the handle toward the upper chest.`,
)
block(
  'shoulders',
  'Kablo istasyonu',
  'Cable station',
  'cable',
  `
facePull|Yüze halat çekiş|Face pull|Halatı yüz hizasına ayarla. Uçlarını yüzünün iki yanına doğru çek.|Set the rope at face height and draw its ends toward either side of your face.
cableRaise|Kablo ile yana açış|Cable lateral raise|Alt makarayı kullan. Dirseğini hafif bükerek kolunu yana kaldır.|Use the low pulley. Lift your arm to the side with a slight elbow bend.
cableRear|Kablo ile ters açış|Cable reverse fly|Omuz hizasındaki kabloları çapraz kavra. Kollarını kontrollü biçimde aç.|Cross the cables at shoulder level. Open the arms slowly with control.
frontCable|Kablo ile öne kaldırma|Cable front raise|Alt makaradan tutacağı al ve omuz hizasına doğru öne kaldır.|Lift the low pulley handle forward toward shoulder height.`,
)
block(
  'arms',
  'Kablo istasyonu',
  'Cable station',
  'cable',
  `
cableCurl|Kablo curl|Cable curl|Alt makarada dirseklerini gövdene yakın tutup tutacağı yukarı kıvır.|Curl the low pulley handle up with elbows close to your sides.
ropeCurl|Halat hammer curl|Rope hammer curl|Avuçların birbirine bakacak şekilde halatı omuzlarına doğru çek.|With palms facing each other, curl the rope toward your shoulders.
ropePush|Halat triseps itiş|Rope pushdown|Üst kollarını sabitle. Dirseklerini açarken halat uçlarını hafifçe ayır.|Keep upper arms still. Spread the rope ends slightly as you extend your elbows.
overheadCable|Baş üstü kablo triseps|Overhead cable triceps extension|Gövden sabitken dirseklerini öne dönük tut ve kollarını uzat.|Brace your torso. Point elbows forward and extend your arms.`,
)
block(
  'glutes',
  'Kablo istasyonu',
  'Cable station',
  'cable',
  `
kickCable|Kablo ile geri tekme|Cable kickback|Bilek aparatını sabitle. Kalçanı döndürmeden bacağını geriye uzat.|Secure the ankle cuff and extend the leg back without rotating your hips.
hipCable|Kablo ile yana bacak açma|Cable hip abduction|Desteğe tutun. Bilek aparatlı bacağını yana aç ve kontrollü kapat.|Hold the support. Move the cuffed leg sideways and return slowly.
pullThrough|Bacak arası kablo çekiş|Cable pull-through|Halatı bacaklarının arasından tut. Kalçanı geriye gönder ve kalçandan doğrul.|Hold the rope between your legs. Hinge back and extend your hips to stand.`,
)
block(
  'core',
  'Kablo istasyonu',
  'Cable station',
  'cable',
  `
cableCrunch|Diz üstü kablo mekik|Kneeling cable crunch|Halatı başının iki yanında tut. Kaburgalarını kalçana doğru yaklaştır.|Hold the rope beside your head. Draw the ribs toward your hips.
pallof|Pallof press|Pallof press|Makaraya yan dön. Ellerini ileri uzatırken gövdenin dönmesine diren.|Stand side-on to the cable and resist rotation as you press forward.
woodchop|Çapraz kablo çekiş|Cable woodchop|Tutacağı iki elinle kavra. Kontrollü şekilde karşı kalçana doğru çek.|Hold the handle with both hands and draw it diagonally toward the opposite hip.`,
)
block(
  'chest',
  'Bar ve sehpa',
  'Barbell and bench',
  'bar',
  `
flatBar|Barbell bench press|Barbell bench press|Emniyet kollarını ayarla. Barı kontrollü şekilde göğsüne indir ve yukarı it.|Set the safety arms. Lower the bar toward the chest and press up.
inclineBar|Eğimli barbell press|Incline barbell press|Eğimli sehpada kürek kemiklerini sabitle. Barı üst göğüs hizasına indir ve it.|Set the incline bench and brace your shoulder blades. Lower to upper chest and press.`,
)
block(
  'chest',
  'Dambıl ve sehpa',
  'Dumbbells and bench',
  'dumbbell',
  `
inclineDB|Eğimli dambıl press|Incline dumbbell press|Eğimli sehpada ağırlıkları göğüs yanlarından yukarı it.|Press the weights up from either side of your chest on an incline bench.
dbFly|Dambıl açış|Dumbbell fly|Hafif bükülü dirseklerle kollarını rahat bir açıya açıp göğüs üzerinde birleştir.|Keeping elbows soft, open the arms within a comfortable range and close over the chest.`,
)
block(
  'back',
  'Serbest ağırlık',
  'Free weights',
  'bar',
  `
barRow|Barbell kürek|Bent-over barbell row|Kalçadan öne eğil. Sırtını sabit tutarak barı alt kaburgalarına çek.|Hinge at the hips. Draw the bar to your lower ribs with a steady back.
singleDB|Tek kol dambıl kürek|Single-arm dumbbell row|Bir elinle sehpaya dayan. Diğer elindeki dambılı kalçana doğru çek.|Brace one hand on a bench. Row the dumbbell toward your hip without twisting.
landmine|Landmine kürek|Landmine row|Barın sabit ucunu kontrol et. Gövdeni sabit tutarak serbest ucu karnına çek.|Check the bar anchor. Keep your torso steady and row the free end toward your abdomen.`,
)
block(
  'legs',
  'Bar ve squat kafesi',
  'Barbell and rack',
  'bar',
  `
backSquat|Barbell squat|Back squat|Emniyet kollarını ayarla. Bar üst sırtındayken diz ve kalçanı büküp ayağından güç alarak doğrul.|Set safety arms. With the bar on your upper back bend hips and knees, then press through your feet to rise.
frontSquat|Ön squat|Front squat|Barı omuzlarının önünde destekle. Dirseklerini yüksek tutarak çömel ve kalk.|Support the bar on the front of your shoulders. Keep elbows up as you squat and stand.
barLunge|Bar ile geri adım|Barbell reverse lunge|Barı üst sırtında sabitle. Geri adım at ve öndeki ayağınla zemini iterek geri dön.|Secure the bar on your upper back. Step back and drive through the lead foot to return.`,
)
block(
  'legs',
  'Dambıl ve sehpa',
  'Dumbbells and bench',
  'dumbbell',
  `
split|Bulgar split squat|Bulgarian split squat|Arka ayağını sabit sehpaya koy. Öndeki dizini ayak yönünde bük ve kalk.|Rest your rear foot on a stable bench. Bend the lead knee in line with your toes, then rise.
stepUp|Sehpaya çıkış|Dumbbell step-up|Sabit basamağa ayağını tam bas. Üstteki bacağınla yüksel ve yavaşça in.|Plant the whole foot on a stable step. Drive up with the lead leg and lower slowly.`,
)
block(
  'arms',
  'Dambıl',
  'Dumbbells',
  'dumbbell',
  `
hammer|Çekiç curl|Hammer curl|Avuçların birbirine baksın. Dirseklerini sabit tutup dambılları omuzlarına kaldır.|Keep palms facing inward. Curl the dumbbells without shifting the elbows.
concentration|Konsantrasyon curl|Concentration curl|Oturarak üst kolunu iç bacağına dayayıp dambılı kontrollü kaldır.|Sit and brace your upper arm on the inner thigh as you curl the dumbbell.
inclineCurl|Eğimli sehpada curl|Incline dumbbell curl|Sırtını eğimli sehpaya yasla. Omuzların sabitken dirseklerini bük.|Rest on the incline bench and bend the elbows without moving your shoulders.
dbTriceps|Baş üstü triseps açış|Overhead dumbbell extension|Dambılı iki elinle tut. Dirsekleri bükerek ağırlığı başının arkasına indirip kaldır.|Hold one dumbbell with both hands. Bend the elbows behind your head, then extend.
kickback|Dambıl triseps kickback|Triceps kickback|Öne eğil. Üst kolunu gövdene paralel tutup dirseğini aç.|Hinge forward. Keep the upper arm beside your torso as you straighten the elbow.`,
)
block(
  'shoulders',
  'Dambıl',
  'Dumbbells',
  'dumbbell',
  `
lateralDB|Dambıl yana açış|Dumbbell lateral raise|Dirseklerini hafif kır. Ağırlıkları omuz hizasına doğru iki yana kaldır.|Keep a slight elbow bend and raise the weights to the sides toward shoulder height.
frontDB|Dambıl öne kaldırma|Dumbbell front raise|Gövdeni sallamadan bir kolunu öne kaldır. Kontrollü indir ve taraf değiştir.|Lift one arm forward without swinging. Lower with control and switch sides.
rearDB|Eğilerek omuz açış|Bent-over reverse fly|Kalçadan öne eğil. Hafif ağırlıkları iki yana açıp indir.|Hinge at your hips. Lift light weights outward and lower slowly.
shrugDB|Dambıl omuz silkme|Dumbbell shrug|Dambıllar yanlarındayken omuzlarını yukarı kaldırıp yavaşça indir.|Hold dumbbells at your sides. Elevate your shoulders and lower them slowly.`,
)
block(
  'legs',
  'Smith makinesi',
  'Smith machine',
  'bar',
  `
smithSquat|Smith squat|Smith machine squat|Emniyet duraklarını ayarla. Sabit hat boyunca rahat derinliğe in ve kalk.|Set safety stops. Follow the rail through a comfortable squat and stand.
smithCalf|Smith baldır kaldırma|Smith machine calf raise|Emniyeti ayarla. Ayaklarının önünden yüksel ve topuklarını indir.|Set the stops first. Rise through the forefoot and lower your heels.
smithSplit|Smith split squat|Smith split squat|Ayaklarını adım pozisyonuna yerleştir. Dizlerini bük ve öndeki ayağınla doğrul.|Use a staggered stance. Bend both knees and press through the lead foot to stand.`,
)
block(
  'chest',
  'Smith makinesi',
  'Smith machine',
  'bar',
  `
smithPress|Smith bench press|Smith machine bench press|Sehpayı bar göğüs ortasına gelecek şekilde ayarla. Emniyet duraklarını kontrol ederek it.|Center the bench so the bar aligns with mid-chest. Check safety stops before pressing.`,
)
block(
  'full',
  'Kettlebell',
  'Kettlebell',
  'bell',
  `
kettleDead|Kettlebell deadlift|Kettlebell deadlift|Ağırlığı iki ayağının arasına al. Kalçadan eğil ve zemini iterek ayağa kalk.|Start with the bell between your feet. Hinge down and drive through the floor to stand.
kettleSquat|Kettlebell squat|Kettlebell goblet squat|Ağırlığı göğsüne yakın tut. Topuklarını kaldırmadan çömelip doğrul.|Hold the bell close to the chest. Squat and rise with heels planted.
kettleRow|Kettlebell kürek|Kettlebell row|Bir elinle destek alıp ağırlığı diğer elinle kalçana doğru çek.|Brace one hand and pull the bell toward your hip with the other.`,
)
block(
  'back',
  'Barfiks demiri',
  'Pull-up bar',
  'pull',
  `
chinUp|Ters tutuş barfiks|Chin-up|Avuçlarını kendine çevir. Sallanmadan dirseklerini aşağı çekip yavaşça in.|With palms facing you, pull the elbows down without swinging and descend slowly.
widePull|Üstten tutuş barfiks|Pull-up|Barı omuzlarından biraz geniş kavra. Göğsünü yukarı taşı ve yavaşça in.|Grip just wider than shoulder width. Lift your chest toward the bar and lower slowly.`,
  'reps',
)
block(
  'cardio',
  '',
  '',
  'run',
  `
treadmill|Koşu bandı|Treadmill|Güvenlik klipsini tak. Düşük hızda başla, durmadan inme.|Attach the safety clip. Start slowly and wait for a full stop before getting off.
inclineWalk|Eğimli yürüyüş bandı|Incline treadmill walk|Önce dengeli bir yürüyüş hızı bul. Eğimi küçük adımlarla ayarla.|Find a steady walking speed before gradually adjusting the incline.
elliptical|Eliptik bisiklet|Elliptical trainer|Ayaklarını pedallara yerleştir. Tutacaklarla birlikte akıcı bir ritim yakala.|Place your feet on the pedals and coordinate a smooth rhythm with the handles.
stairs|Merdiven makinesi|Stair climber|Düşük hız seç. Her basamağa ayağını dengeli yerleştir.|Choose a low speed and plant your feet securely on each step.
rowingErg|Kürek ergometresi|Rowing ergometer|Ayaklarını sabitle. Bacaklarınla it, gövdeni aç ve tutacağı kaburgalarına çek.|Strap in. Drive with your legs, open your hips and pull the handle to your ribs.
skiErg|Kayak ergometresi|SkiErg|Tutacakları kavra. Kalçadan hafif eğilerek iki tutacağı aşağı çek.|Grip the handles. Hinge slightly at the hips as you pull both handles downward.`,
  'time',
)
block(
  'cardio',
  '',
  '',
  'bike',
  `
bike|Dikey kondisyon bisikleti|Upright exercise bike|Seleyi pedal en alttayken diz hafif bükülü kalacak şekilde ayarla.|Set the saddle so the knee stays slightly bent at the bottom of the stroke.
recumbent|Yatay bisiklet|Recumbent bike|Sırtını desteğe yasla. Pedal uzaktayken dizini kilitlemeden çevir.|Rest your back on the pad and pedal without locking the knee at full reach.
spin|Spinning bisikleti|Spin bike|Sele ve gidon ayarını kontrol et. Rahat bir dirençle pedal çevir.|Check the saddle and handlebars. Pedal with a comfortable resistance.
airBike|Hava dirençli bisiklet|Air bike|Pedal çevirirken kollarınla tutacakları sırasıyla itip çek.|Alternate pushing and pulling the handles as you pedal.`,
  'time',
)

export const personal = (book, id) => book?.equipment?.find((item) => item.id === id)
export const extra = (id) => (Object.hasOwn(extras, id) ? extras[id] : undefined)
export const tracking = (book, id) => extra(id)?.track || personal(book, id)?.track || 'load'
export const escapeText = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const simplified = (value) =>
  value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('ı', 'i')
    .replace(/\s+/g, ' ')
    .trim()
export const duplicates = (a, b) =>
  a.id !== b.id && simplified(a.gear) === simplified(b.gear) && simplified(a.name) === simplified(b.name)
export const inUse = (book, id) => book.sessions.some((s) => s.moves.some((m) => m.id === id))
export const cleanName = (str, max) =>
  typeof str === 'string' &&
  str.trim() === str &&
  str.length <= max &&
  !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(str)

export const baseGroups = {
  bench: 'chest',
  row: 'back',
  press: 'shoulders',
  pull: 'back',
  curl: 'arms',
  extension: 'arms',
  goblet: 'legs',
  hips: 'glutes',
  legs: 'legs',
  hinge: 'legs',
  calves: 'legs',
  legcurl: 'legs',
  push: 'chest',
  wall: 'chest',
  tap: 'core',
  dog: 'core',
  superman: 'back',
  pike: 'shoulders',
  squat: 'legs',
  lunge: 'legs',
  bridge: 'glutes',
  sidestep: 'legs',
  kicks: 'glutes',
  toe: 'legs',
}
