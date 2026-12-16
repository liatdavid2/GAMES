/* Original illustrations of classic literary fairy-tale characters. */
const INTRO={character:'פיית ארץ האגדות',kind:'intro',color:'#ffe19b',icon:'📖',prop:'ספר האגדות',task:'שלום ילדים וילדות! ברוכים הבאים לארץ האגדות! עשרה מפתחות זהב התפזרו בגינה. כדי לפתוח את תיבת האוצר, נצטרך למצוא את כולם. בכל תחנה נפגוש חבר או חברה מהאגדות, נעשה משימה ביחד ונקבל מפתח ורמז למקום הבא. מוכנים? בואו נצא להרפתקה!'};
const MISSIONS=[
{character:'אלאדין ושטיח הקסמים',prop:'שטיח קסמים',icon:'🧞',kind:'aladdin',color:'#42e4cc',task:'פרשו ידיים לצדדים ועופו כמו שטיח קסמים עד לעץ שהמוביל מצביע עליו ובחזרה!'},
{character:'בת הים הקטנה',prop:'צדפת הפנינים',icon:'🧜‍♀️',kind:'mermaid',color:'#69e8ff',task:'שחו באוויר, קפצו כמו דולפינים והתקדמו הצידה כמו סרטנים!'},
{character:'פיטר פן',prop:'נוצת המעוף',icon:'🧚',kind:'peter',color:'#a5eaff',task:'עופו בין העצים, דלגו מעל עננים דמיוניים והגיעו יחד לארץ לעולם לא!'},
{character:'סינדרלה והכרכרה הקסומה',prop:'כרכרת הפלא',icon:'👸',kind:'cinderella',color:'#f5b4ed',task:'דהרו כמו סוסים, הקיפו את העץ ועזרו לסינדרלה להגיע לנשף!'},
{character:'פינוקיו המצחיק',prop:'תיאטרון הבובות',icon:'🤥',kind:'pinocchio',color:'#ffd47f',task:'לכו כמו בובות עץ, רקדו וקפצו. כשהמוביל אומר פסלים, קפאו בתנוחה מצחיקה!'},
{character:'רפונזל ומגדל הקסם',prop:'מגדל הקסם',icon:'🌸',kind:'rapunzel',color:'#ecd098',task:'התרוצצו בגינה וחפשו דברים בצבעים ירוק, צהוב וחום. הצביעו עליהם בלי לקטוף דבר!'},
{character:'המלך ארתור ואבירי הממלכה',prop:'מגן המלכות',icon:'⚔️',kind:'arthur',color:'#9edbff',task:'צעדו כמו אבירים, קפצו מעל נהר דמיוני והתכופפו מתחת לגשר קסום!'},
{character:'אליס בארץ הפלאות',prop:'שעון הפלאות',icon:'🐇',kind:'alice',color:'#ffb6d3',task:'הפכו לענקים, התכווצו לגודל של נמלים וקפצו כמו הארנב הלבן!'},
{character:'ג׳ק ואפון הקסם',prop:'אפון הקסם',icon:'🌱',kind:'jack',color:'#9def8c',task:'טפסו על גבעול דמיוני, רוצו מסביב לעץ וקפצו גבוה כדי להגיע לעננים!'},
{character:'אוצר ארץ האגדות',prop:'תיבת האוצר הקסומה',icon:'💎',kind:'final',color:'#ffd76c',task:'כולם ביחד! קפצו, מחאו כפיים וצעקו: קסם האגדות! המפתח העשירי יפתח את תיבת האוצר!'}
];
const activityNarration=m=>`הגעתם אל ${m.character}! ${m.task}`;
const introNarration=()=>INTRO.task+' '+(window.HUNT_CLUES?.locations?.[0]||'');
