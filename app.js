'use strict';
/* প্রাথমিক ডিজিটাল হাব — ক্লাস রুটিন জেনারেটর ও স্কুল টুলস
   সব তথ্য localStorage-এ এই ব্রাউজারেই সংরক্ষিত হয়। কোনো সার্ভার নেই। */

const $ = (id) => document.getElementById(id);
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const bn = (v) => String(v).replace(/\d/g, (d) => BN_DIGITS[d]);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার'];
const CLASS_DEFS = [
  { key: 'pre', label: 'প্রাক-প্রাথমিক' },
  { key: '1', label: '১ম শ্রেণি' },
  { key: '2', label: '২য় শ্রেণি' },
  { key: '3', label: '৩য় শ্রেণি' },
  { key: '4', label: '৪র্থ শ্রেণি' },
  { key: '5', label: '৫ম শ্রেণি' },
];

function weightedPool(classKey) {
  if (classKey === 'pre') return ['ভাষা ও ছড়া', 'সংখ্যা ও আকার', 'ভাষা ও ছড়া', 'পরিবেশ পরিচিতি', 'গান ও ছবি আঁকা', 'খেলা ও শরীরচর্চা', 'সংখ্যা ও আকার', 'গল্প শোনা', 'পরিবেশ পরিচিতি', 'খেলা ও শরীরচর্চা'];
  if (classKey === '1') return ['বাংলা', 'গণিত', 'ইংরেজি', 'বাংলা', 'গণিত', 'বিজ্ঞান', 'ধর্ম শিক্ষা', 'শারীরিক শিক্ষা', 'চারু ও কারুকলা', 'ইংরেজি'];
  if (classKey === '2') return ['বাংলা', 'গণিত', 'ইংরেজি', 'বাংলা', 'গণিত', 'বিজ্ঞান', 'বাংলাদেশ ও বিশ্বপরিচয়', 'ধর্ম শিক্ষা', 'শারীরিক শিক্ষা', 'চারু ও কারুকলা', 'ইংরেজি'];
  return ['বাংলা', 'গণিত', 'ইংরেজি', 'বাংলা', 'বিজ্ঞান', 'গণিত', 'বাংলাদেশ ও বিশ্বপরিচয়', 'ইংরেজি', 'ধর্ম শিক্ষা', 'শারীরিক শিক্ষা', 'চারু ও কারুকলা', 'বিজ্ঞান', 'বাংলা', 'গণিত'];
}
const ALL_SUBJECTS = [...new Set([
  ...CLASS_DEFS.flatMap((c) => weightedPool(c.key)),
  'কম্পিউটার ও তথ্যপ্রযুক্তি', 'সংস্কৃতি ও খেলাধুলা',
  'ধর্ম শিক্ষা', 'বিজ্ঞান', 'সমন্বিত (সা.বি. ও প্রা.বি.)', 'বাংলাদেশের সংস্কৃতি',
  'শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা', 'খেলাধুলা', 'কাবিং', 'খেলাধুলা/সহশিক্ষাক্রমিক কার্যক্রম/কাবিং/এসআরএম',
])];
/* শিক্ষার্থী ও রেজাল্ট ডেটা (students-data.js থেকে; না থাকলে খালি তালিকা) */
const ALL_STUDENTS = (typeof RESULT_DATA !== 'undefined' && Array.isArray(RESULT_DATA.students)) ? RESULT_DATA.students : [];
const RESULT_SUBJECTS_LIST = (typeof RESULT_DATA !== 'undefined' && Array.isArray(RESULT_DATA.subjects)) ? RESULT_DATA.subjects : [];
const TREE_INFO = (typeof TREE_DATA !== 'undefined') ? TREE_DATA : null;

/* ---------- নমুনা কনটেন্ট: নোটিশ ও পাঠ পরিকল্পনা ---------- */
const NOTICES = [
  { title: 'শিক্ষাবর্ষের ছুটির তালিকা ও পঞ্জিকা অনুমোদন', cat: 'ছুটি ও পঞ্জিকা', date: '২০২৬ শিক্ষাবর্ষ', ref: 'নমুনা', org: 'প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়', sample: true,
    summary: 'সরকারি প্রাথমিক বিদ্যালয়ের বার্ষিক মোট ছুটির দিনসংখ্যা ও জাতীয় দিবস পালনের রূপরেখা। প্রকৃত তালিকা অফিসিয়াল প্রকাশনা থেকে যাচাই করে নিন।' },
  { title: 'প্রাথমিক শিক্ষা সমাপনী ও ধারাবাহিক মূল্যায়ন নির্দেশিকা', cat: 'মূল্যায়ন', date: '২০২৬ শিক্ষাবর্ষ', ref: 'নমুনা', org: 'প্রাথমিক শিক্ষা অধিদপ্তর (ডিপিই)', sample: true,
    summary: '১ম থেকে ৫ম শ্রেণি পর্যন্ত প্রান্তিক মূল্যায়ন, পারদর্শিতা সূচক ও আচরণগত সূচক লিপিবদ্ধ করার নিয়মাবলীর সারাংশ।' },
  { title: 'শিক্ষকদের ছুটির বিধিমালা ও আবেদনের নিয়ম', cat: 'মানবসম্পদ', date: 'চলতি নির্দেশনা', ref: 'নমুনা', org: 'প্রাথমিক শিক্ষা অধিদপ্তর (ডিপিই)', sample: true,
    summary: 'নৈমিত্তিক ছুটি (CL), অর্জিত ছুটি, চিকিৎসা ছুটি ও মাতৃত্বকালীন ছুটি গ্রহণের বিধান ও আবেদনের ফরম্যাটের সংক্ষিপ্ত বিবরণ।' },
  { title: 'IPEMIS-এ শিক্ষক ও শিক্ষার্থীর তথ্য হালনাগাদ', cat: 'তথ্য ব্যবস্থা', date: 'চলতি নির্দেশনা', ref: 'নমুনা', org: 'প্রাথমিক শিক্ষা অধিদপ্তর (ডিপিই)', sample: true,
    summary: 'শিক্ষক প্রোফাইল যাচাই, সার্ভিস রেকর্ডের ভুল সংশোধন ও শিক্ষার্থীদের জন্ম নিবন্ধন যাচাই করার ধাপ-ভিত্তিক নির্দেশনা।' },
  { title: 'মিড-ডে মিল ও স্বাস্থ্য পরীক্ষা কার্যক্রম তদারকি', cat: 'বিদ্যালয় পরিচালনা', date: 'চলতি নির্দেশনা', ref: 'নমুনা', org: 'প্রাথমিক শিক্ষা অধিদপ্তর (ডিপিই)', sample: true,
    summary: 'শিক্ষার্থীদের উপস্থিতি বৃদ্ধি ও পুষ্টিমান উন্নয়নে মিড-ডে মিল সুষ্ঠুভাবে পরিচালনার তদারকি সংক্রান্ত নির্দেশনা।' },
  { title: 'সার্ভিস বুক হালনাগাদ ও GPF ব্যালেন্স যাচাই', cat: 'বেতন ও GPF', date: 'চলতি নির্দেশনা', ref: 'নমুনা', org: 'প্রাথমিক শিক্ষা অধিদপ্তর (ডিপিই)', sample: true,
    summary: 'শিক্ষক-কর্মচারীদের সার্ভিস বুক হালনাগাদ ও জিপিএফ হিসাবের সর্বশেষ স্থিতি উপজেলা হিসাবরক্ষণ অফিসের সাথে সমন্বয়করণ।' },
];

const LESSONS = [
  { cls: '3', clsLabel: '৩য় শ্রেণি', subject: 'বাংলা', title: 'বাংলা: গল্প পাঠ — রাজা ও তাঁর তিন কন্যা', duration: '৪০ মিনিট',
    objectives: ['গল্পটি শুদ্ধ ও স্পষ্ট উচ্চারণে পড়তে পারবে।', 'নতুন শব্দের অর্থ জেনে বাক্যে প্রয়োগ করতে পারবে।', 'বাবা-মায়ের প্রতি ভালোবাসা প্রকাশ সংক্রান্ত প্রশ্নের উত্তর দিতে পারবে।'],
    materials: ['পাঠ্যবই', 'ছবিযুক্ত চার্ট', 'শব্দকার্ড', 'চক-বোর্ড'],
    steps: [
      { name: 'প্রস্তুতি ও প্রেষণা', time: '৫ মিনিট', teacher: 'কুশল বিনিময় করে মজার ছবি দেখিয়ে প্রশ্ন করব — ছবিতে কাকে দেখতে পাচ্ছো?', student: 'ছবি দেখে মনোযোগ দিয়ে উত্তর দেবে।' },
      { name: 'উপস্থাপন ও সরব পাঠ', time: '১৫ মিনিট', teacher: 'আদর্শ পাঠ দেব; কঠিন শব্দগুলো বোর্ডে লিখে অর্থ বুঝিয়ে সরব পাঠ করাব।', student: 'শিক্ষকের পর আঙুল রেখে অনুসরণ করবে ও সরব পাঠ করবে।' },
      { name: 'দলগত কাজ', time: '১০ মিনিট', teacher: 'শ্রেণিকে দুই দলে ভাগ করে শব্দকার্ড মিলিয়ে নতুন বাক্য তৈরি করতে দেব।', student: 'দলে আলোচনা করে বাক্য তৈরি করে দলনেতা উপস্থাপন করবে।' },
      { name: 'মূল্যায়ন ও সমাপনী', time: '১০ মিনিট', teacher: 'মৌখিক ও লিখিত প্রশ্নের মাধ্যমে শিখনফল যাচাই করব এবং বাড়ির কাজ দেব।', student: 'প্রশ্নের উত্তর খাতায় লিখবে, বাড়ির কাজ ডায়েরিতে তুলবে।' },
    ],
    evaluation: '১. রাজকন্যার নাম কী ছিল? ২. শব্দকার্ড দিয়ে নিজের ভাষায় একটি বাক্য তৈরি করো।', homework: 'গল্পের ৩টি নতুন শব্দ দিয়ে নিজের ভাষায় বাক্য তৈরি করে আনবে।' },
  { cls: '4', clsLabel: '৪র্থ শ্রেণি', subject: 'বিজ্ঞান', title: 'বিজ্ঞান: মাটি ও মাটির প্রকারভেদ', duration: '৪০ মিনিট',
    objectives: ['মাটি কী তা সংজ্ঞায়িত করতে পারবে।', 'বেলে, এঁটেল ও দোআঁশ মাটির বৈশিষ্ট্য শনাক্ত করতে পারবে।'],
    materials: ['তিন ধরনের মাটির নমুনা', 'আতশকাঁচ', 'পানি ও গ্লাস', 'ছক পোস্টার'],
    steps: [
      { name: 'পূর্বজ্ঞান যাচাই', time: '৫ মিনিট', teacher: 'তিনটি ভিন্ন রঙের মাটির পাত্র দেখিয়ে প্রশ্ন করব — আমাদের চারপাশের মাটি কয় ধরনের?', student: 'অভিজ্ঞতা থেকে উত্তর দেবে।' },
      { name: 'কার্যক্রম ও পর্যবেক্ষণ', time: '২০ মিনিট', teacher: 'মাটি দিয়ে গোল পিণ্ড বানাতে ও পানি দিয়ে লক্ষ্য করতে বলব।', student: 'দানাদার আর আঠালো মাটির পার্থক্য ছকে নোট করবে।' },
      { name: 'সারসংক্ষেপ ও মূল্যায়ন', time: '১৫ মিনিট', teacher: 'তুলনামূলক চার্ট তৈরি করে বুঝিয়ে দেব; প্রশ্ন করে যাচাই করব।', student: 'চার্টের সাথে নিজের পর্যবেক্ষণ মিলিয়ে উত্তর দেবে।' },
    ],
    evaluation: 'কোন মাটিতে কোন ফসল ভালো জন্মে তা উদাহরণসহ বলো।', homework: 'বাড়ির আশপাশের এক মুঠো মাটি সংগ্রহ করে তার ধরন খাতায় লিখে আনবে।' },
  { cls: '2', clsLabel: '২য় শ্রেণি', subject: 'ইংরেজি', title: 'English for Today: Numbers 1–10', duration: '৪০ মিনিট',
    objectives: ['1–10 পর্যন্ত সংখ্যা ইংরেজিতে বলতে ও লিখতে পারবে।', 'সংখ্যা দেখে সঠিক ইংরেজি শব্দটি শনাক্ত করতে পারবে।'],
    materials: ['সংখ্যার কার্ড', 'বোর্ড', 'খাতা-কলম'],
    steps: [
      { name: 'Warm-up & Song', time: '৫ মিনিট', teacher: 'সংখ্যার ছড়া গাইতে নেতৃত্ব দেব।', student: 'ছড়ার সাথে সুর মেলাবে ও হাতের আঙুলে সংখ্যা দেখাবে।' },
      { name: 'Practice & Identification', time: '২০ মিনিট', teacher: 'কার্ড দেখিয়ে সংখ্যা ও শব্দ মেলাতে বলব।', student: 'সঠিক জোড়া মিলিয়ে বলবে।' },
      { name: 'Writing & Feedback', time: '১৫ মিনিট', teacher: 'খাতায় লেখার অনুশীলন করাব ও ভুল ধরিয়ে দেব।', student: 'সংখ্যা লিখে দেখাবে।' },
    ],
    evaluation: 'শিক্ষক যেকোনো সংখ্যা বললে শিক্ষার্থী কার্ডটি খুঁজে দেখাবে।', homework: '১–১০ সংখ্যা শব্দসহ তিনবার করে লিখে আনবে।' },
  { cls: '5', clsLabel: '৫ম শ্রেণি', subject: 'গণিত', title: 'গণিত: ল.সা.গু ও গ.সা.গু নির্ণয়', duration: '৪০ মিনিট',
    objectives: ['ল.সা.গু ও গ.সা.গু-এর সংজ্ঞা বলতে পারবে।', 'দুই বা তিনটি সংখ্যার ল.সা.গু ও গ.সা.গু নির্ণয় করতে পারবে।'],
    materials: ['পাঠ্যবই', 'চক-বোর্ড', 'অনুশীলন খাতা'],
    steps: [
      { name: 'ধারণা তৈরি', time: '১০ মিনিট', teacher: 'গুণিতক ও গুণনীয়কের উদাহরণ দিয়ে পার্থক্য বোঝাব।', student: 'উদাহরণ শুনে নিজে একটি করে উদাহরণ দেবে।' },
      { name: 'সমন্বিত অনুশীলন', time: '২০ মিনিট', teacher: 'বোর্ডে ধাপে ধাপে সমাধান করে শিক্ষার্থীদেরও সমাধান করতে বলব।', student: 'খাতায় হিসাব করে ফলাফল মেলাবে।' },
      { name: 'মূল্যায়ন', time: '১০ মিনিট', teacher: 'ছোট সমস্যা দিয়ে দ্রুত যাচাই করব।', student: 'উত্তর লিখে জমা দেবে।' },
    ],
    evaluation: '১২ ও ১৮-এর ল.সা.গু ও গ.সা.গু নির্ণয় করো।', homework: 'বইয়ের অধ্যায়ের ৫টি সমস্যা সমাধান করে আনবে।' },
  { cls: '1', clsLabel: '১ম শ্রেণি', subject: 'বাংলা', title: 'বাংলা: স্বরবর্ণ পরিচিতি ও লেখা', duration: '৩৫ মিনিট',
    objectives: ['স্বরবর্ণগুলো দেখে চিনতে পারবে।', 'সঠিকভাবে স্বরবর্ণ লিখতে পারবে।'],
    materials: ['বর্ণমালা চার্ট', 'স্লেট বা খাতা', 'রঙিন কলম'],
    steps: [
      { name: 'পরিচিতি', time: '১০ মিনিট', teacher: 'চার্ট দেখিয়ে প্রতিটি বর্ণের নাম ও উচ্চারণ শেখাব।', student: 'শিক্ষকের সাথে সাথে উচ্চারণ করবে।' },
      { name: 'লেখা অনুশীলন', time: '১৫ মিনিট', teacher: 'বোর্ডে লিখে হাতের গঠন দেখিয়ে দেব।', student: 'খাতায় অনুশীলন করবে।' },
      { name: 'খেলা ও যাচাই', time: '১০ মিনিট', teacher: 'বর্ণ খোঁজার খেলার মাধ্যমে যাচাই করব।', student: 'সঠিক বর্ণটি তুলে ধরবে।' },
    ],
    evaluation: 'শিক্ষক বর্ণের নাম বললে শিক্ষার্থী সঠিক বর্ণটি দেখাবে।', homework: 'অ–ঔ পর্যন্ত তিনবার করে লিখে আনবে।' },
  { cls: 'pre', clsLabel: 'প্রাক-প্রাথমিক', subject: 'ভাষা ও ছড়া', title: 'প্রাক-প্রাথমিক: ছড়া ও গল্পের জাদু', duration: '৩০ মিনিট',
    objectives: ['ছড়া মুখস্থ বলতে পারবে।', 'ছবি দেখে গল্পের ঘটনা বলতে পারবে।'],
    materials: ['ছড়ার ছবির বই', 'হাতের পুতুল', 'রঙিন কাগজ'],
    steps: [
      { name: 'ছড়া ও অঙ্গভঙ্গি', time: '১০ মিনিট', teacher: 'অঙ্গভঙ্গিসহ ছড়া শেখাব।', student: 'অঙ্গভঙ্গি করে ছড়া বলবে।' },
      { name: 'গল্প শোনা', time: '১০ মিনিট', teacher: 'পুতুল দিয়ে ছোট গল্প শোনাব।', student: 'মনোযোগ দিয়ে শুনবে ও প্রশ্নের উত্তর দেবে।' },
      { name: 'ছবি আঁকা', time: '১০ মিনিট', teacher: 'গল্পের প্রিয় অংশ আঁকতে বলব।', student: 'ছবি এঁকে রঙ করবে।' },
    ],
    evaluation: 'ছড়াটি আবৃত্তি করে শোনাও — এই নির্দেশনায় সবার অংশগ্রহণ দেখব।', homework: 'পরিবারের কাউকে ছড়াটি শোনাবে।' },
];
/* lessons-data.js থেকে আসা অতিরিক্ত পাঠ পরিকল্পনা (১ম–৫ম সব প্রধান বিষয়) */
if (typeof EXTRA_LESSONS !== 'undefined' && Array.isArray(EXTRA_LESSONS)) LESSONS.push(...EXTRA_LESSONS);
const LESSON_SUBJECT_ORDER = ['বাংলা', 'ইংরেজি', 'গণিত', 'বিজ্ঞান', 'বাংলাদেশ ও বিশ্বপরিচয়', 'ধর্ম শিক্ষা', 'বাংলাদেশের সংস্কৃতি', 'ভাষা ও ছড়া'];
LESSONS.sort((a, b) => {
  const ca = a.cls === 'pre' ? 0 : parseInt(a.cls, 10) || 0;
  const cb = b.cls === 'pre' ? 0 : parseInt(b.cls, 10) || 0;
  if (ca !== cb) return ca - cb;
  const sa = LESSON_SUBJECT_ORDER.indexOf(a.subject), sb = LESSON_SUBJECT_ORDER.indexOf(b.subject);
  return (sa === -1 ? 99 : sa) - (sb === -1 ? 99 : sb);
});

/* ---------- state ---------- */
const LS_KEY = 'primary-digital-hub-v1';
function defaultState() {
  return {
    school: { name: 'চাঁপাতলা সরকারি প্রাথমিক বিদ্যালয়', type: 'সরকারি প্রাথমিক বিদ্যালয়', upazila: 'মনিরামপুর', district: 'যশোর', headTeacher: '', year: '২০২৭' },
    settings: { shiftMode: 'double', includePre: false, periods: 6, start: '09:00', duration: 45, breakAfter: 3, breakMinutes: 30, aftStart: '13:00', aftPeriods: 5, aftDuration: 40 },
    teachers: [
      { id: uid(), name: 'এ এইচ এম আমিনুর রহমান', subject: '', designation: 'ভারপ্রাপ্ত প্রধান শিক্ষক' },
      { id: uid(), name: 'মো: শরিফুল ইসলাম', subject: '', designation: 'সহকারী শিক্ষক' },
      { id: uid(), name: 'শুয়াইব হোসাইন', subject: '', designation: 'সহকারী শিক্ষক' },
      { id: uid(), name: 'মো: মেহেদী হাসান', subject: '', designation: 'সহকারী শিক্ষক' },
      { id: uid(), name: 'মো: মেহেদী হাসান', subject: '', designation: 'সহকারী শিক্ষক' },
    ],
    routine: {},
    view: { shift: 'morning', cls: '' },
    v2nape: true,
  };
}
let state = defaultState();
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } }
function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const d = defaultState();
    state.school = { ...d.school, ...(saved.school || {}) };
    state.settings = { ...d.settings, ...(saved.settings || {}) };
    if (Array.isArray(saved.teachers)) state.teachers = saved.teachers;
    if (saved.routine && typeof saved.routine === 'object') state.routine = saved.routine;
    if (saved.view) state.view = { ...d.view, ...saved.view };
    /* পুরনো সেভে নাম খালি থাকলে ডিফল্ট বিদ্যালয়ের নামই ব্যবহার হোক */
    if (!state.school.name || !state.school.name.trim()) state.school.name = 'চাঁপাতলা সরকারি প্রাথমিক বিদ্যালয়';
    /* পুরনো নমুনা শিক্ষক তালিকা সেভ থাকলে চাঁপাতলা সরকারি প্রাথমিক বিদ্যালয়ের শিক্ষক তালিকা বসান */
    const SAMPLE_TEACHERS = ['আব্দুস সালাম', 'শারমিন সুলতানা', 'নূরুল ইসলাম', 'বিউটি রানী দাস'];
    if (Array.isArray(state.teachers) && state.teachers.length && state.teachers.every((t) => SAMPLE_TEACHERS.includes(t.name))) {
      state.teachers = d.teachers;
      Object.values(state.routine || {}).forEach((sh) => Object.values(sh || {}).forEach((days) => {
        if (!Array.isArray(days)) return;
        days.forEach((day) => { if (Array.isArray(day)) day.forEach((cell) => { if (cell && SAMPLE_TEACHERS.includes(cell.t)) cell.t = ''; }); });
      }));
    }
    /* নাম সংশোধন: মো: মেহেদী হাসা -> মো: মেহেদী হাসান (আগের সেভের তালিকা ও রুটিনের ঘরেও) */
    if (Array.isArray(state.teachers)) {
      state.teachers = state.teachers.map((t) => (t && t.name === 'মো: মেহেদী হাসা' ? { ...t, name: 'মো: মেহেদী হাসান' } : t));
    }
    Object.values(state.routine || {}).forEach((sh) => Object.values(sh || {}).forEach((days) => {
      if (!Array.isArray(days)) return;
      days.forEach((day) => { if (Array.isArray(day)) day.forEach((cell) => { if (cell && cell.t === 'মো: মেহেদী হাসা') cell.t = 'মো: মেহেদী হাসান'; }); });
    }));
    /* NAPE ২০২৭ দুই-শিফট আপডেট: পুরনো সেভে আগের কাঠামো থাকলে নতুন কাঠামোতে রিসেট */
    if (!saved.v2nape) {
      state.settings.shiftMode = 'double';
      state.routine = {};
      state.v2nape = true;
    }
    /* নাম ও পদবী আপডেট: এ এইচ এম আমিনুর রহমান; বাকি শিক্ষকদের পদবী সহকারী শিক্ষক */
    if (Array.isArray(state.teachers)) {
      state.teachers = state.teachers.map((t) => {
        if (!t || !t.name) return t;
        const nt = { ...t };
        if (nt.name === 'এইচ এম আমিনুর রহমান') nt.name = 'এ এইচ এম আমিনুর রহমান';
        if (nt.name === 'এ এইচ এম আমিনুর রহমান' && !nt.designation) {
          if (nt.subject && nt.subject.includes('প্রধান')) { nt.designation = nt.subject; nt.subject = ''; }
          else nt.designation = 'ভারপ্রাপ্ত প্রধান শিক্ষক';
        }
        if (['মো: শরিফুল ইসলাম', 'শুয়াইব হোসাইন', 'মো: মেহেদী হাসান'].includes(nt.name) && !nt.designation) nt.designation = 'সহকারী শিক্ষক';
        return nt;
      });
    }
    Object.values(state.routine || {}).forEach((sh) => Object.values(sh || {}).forEach((days) => {
      if (!Array.isArray(days)) return;
      days.forEach((day) => { if (Array.isArray(day)) day.forEach((cell) => { if (cell && cell.t === 'এইচ এম আমিনুর রহমান') cell.t = 'এ এইচ এম আমিনুর রহমান'; }); });
    }));
    /* ডিফল্ট অবস্থান: মনিরামপুর, যশোর (সেভে খালি থাকলে) */
    if (!state.school.upazila || !state.school.upazila.trim()) state.school.upazila = 'মনিরামপুর';
    if (!state.school.district || !state.school.district.trim()) state.school.district = 'যশোর';
  } catch (e) { /* ভাঙা ডেটা হলে ডিফল্ট */ }
}

let toastTimer = null;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- shift / class helpers ---------- */
function shifts() {
  const s = state.settings;
  if (s.shiftMode === 'double') {
    /* NAPE ২০২৭ দুই-শিফট কাঠামো: ১ম–২য় শ্রেণি সকাল, ৩য়–৫ম শ্রেণি দুপুর (সমাবেশ ও বিরতিসহ) */
    return [
      {
        id: 'morning', label: 'প্রথম শিফট (১ম–২য় শ্রেণি)', periods: 4,
        slots: [
          { type: 'period', start: '09:00', end: '09:50' },
          { type: 'period', start: '09:50', end: '10:30' },
          { type: 'period', start: '10:30', end: '11:10' },
          { type: 'period', start: '11:10', end: '11:45' },
          { type: 'assembly', label: 'দৈনিক সমাবেশ', start: '11:45', end: '12:05' },
        ],
      },
      {
        id: 'afternoon', label: 'দ্বিতীয় শিফট (৩য়–৫ম শ্রেণি)', periods: 5,
        slots: [
          { type: 'assembly', label: 'দৈনিক সমাবেশ', start: '11:45', end: '12:05' },
          { type: 'period', start: '12:05', end: '12:45' },
          { type: 'period', start: '12:45', end: '13:25' },
          { type: 'break', label: 'বিরতি', start: '13:25', end: '14:15' },
          { type: 'period', start: '14:15', end: '14:55' },
          { type: 'period', start: '14:55', end: '15:35' },
          { type: 'period', start: '15:35', end: '16:15' },
        ],
      },
    ];
  }
  return [{
    id: 'morning', label: 'এক শিফট',
    start: s.start, periods: clampInt(s.periods, 1, 10, 6), duration: clampInt(s.duration, 20, 90, 45),
    breakAfter: clampInt(s.breakAfter, 0, 10, 3), breakMinutes: clampInt(s.breakMinutes, 0, 60, 30),
  }];
}
function clampInt(v, lo, hi, fb) { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb; }
function classes() { return CLASS_DEFS.filter((c) => c.key !== 'pre' || state.settings.includePre); }
/* দুই শিফটে শ্রেণিভিত্তিক শিফট: ছোট শ্রেণি প্রথম শিফটে, বড় শ্রেণি দ্বিতীয় শিফটে (NAPE কাঠামো) */
function classesForShift(shiftId) {
  const all = classes();
  if (state.settings.shiftMode !== 'double') return all;
  if (shiftId === 'afternoon') return all.filter((c) => ['3', '4', '5'].includes(c.key));
  return all.filter((c) => !['3', '4', '5'].includes(c.key));
}
function shiftById(id) { return shifts().find((s) => s.id === id) || shifts()[0]; }
function resolveView() {
  const sh = shifts().map((s) => s.id);
  if (!sh.includes(state.view.shift)) state.view.shift = sh[0];
  const cl = classesForShift(state.view.shift).map((c) => c.key);
  if (!cl.includes(state.view.cls)) state.view.cls = cl[0];
}

function timeToMin(t) { const [h, m] = String(t || '09:00').split(':').map((x) => parseInt(x, 10) || 0); return h * 60 + m; }
function periodWord(mins) {
  const h = Math.floor(mins / 60) % 24;
  if (h >= 4 && h < 6) return 'ভোর';
  if (h >= 6 && h < 12) return 'সকাল';
  if (h >= 12 && h < 16) return 'দুপুর';
  if (h >= 16 && h < 19) return 'বিকেল';
  if (h >= 19 && h < 21) return 'সন্ধ্যা';
  return 'রাত';
}
function fmtTime(mins) {
  const h24 = Math.floor(mins / 60) % 24, m = mins % 60;
  let h12 = h24 % 12; if (h12 === 0) h12 = 12;
  return bn(String(h12) + ':' + String(m).padStart(2, '0'));
}
function fmtTimeWithWord(mins) { return fmtTime(mins) + ' ' + periodWord(mins); }
function fmtTimeRange(start, end) {
  return periodWord(start) === periodWord(end)
    ? fmtTime(start) + '–' + fmtTime(end) + ' ' + periodWord(end)
    : fmtTimeWithWord(start) + '–' + fmtTimeWithWord(end);
}
/* shift-এর কলামসমূহ: পিরিয়ড ও (থাকলে) বিরতি/সমাবেশ */
function columnsFor(shift) {
  if (Array.isArray(shift.slots)) {
    let pi = 0;
    return shift.slots.map((sl) => {
      if (sl.type === 'period') {
        const c = { type: 'period', idx: pi, label: 'পিরিয়ড ' + bn(pi + 1) + (pi === 0 ? 'য়' : ''), start: timeToMin(sl.start), end: timeToMin(sl.end) };
        pi++;
        return c;
      }
      return { type: sl.type, label: sl.label || sl.type, start: timeToMin(sl.start), end: timeToMin(sl.end) };
    });
  }
  const cols = []; let cur = timeToMin(shift.start);
  for (let i = 0; i < shift.periods; i++) {
    const end = cur + shift.duration;
    cols.push({ type: 'period', idx: i, label: 'পিরিয়ড ' + bn(i + 1) + (i === 0 ? 'য়' : ''), start: cur, end });
    cur = end;
    if (shift.breakAfter === i + 1 && i < shift.periods - 1 && shift.breakMinutes > 0) {
      const bEnd = cur + shift.breakMinutes;
      cols.push({ type: 'break', label: 'বিরতি', start: cur, end: bEnd });
      cur = bEnd;
    }
  }
  return cols;
}

/* ---------- routine generation ---------- */
function genDay(classKey, classIdx, dayIdx, periods) {
  /* NAPE ২০২৭ দুই-শিফট পদ্ধতি (শ্রেণি ১–৫): মূল বিষয় প্রতিদিন, শেষ পিরিয়ডসমূহে সাপ্তাহিক বণ্টন */
  if (state.settings.shiftMode === 'double' && ['1', '2', '3', '4', '5'].includes(classKey)) {
    const GROUP = 'খেলাধুলা/সহশিক্ষাক্রমিক কার্যক্রম/কাবিং/এসআরএম';
    let subjects;
    if (classKey === '1' || classKey === '2') {
      const core = classKey === '1' ? ['বাংলা', 'ইংরেজি', 'গণিত'] : ['গণিত', 'বাংলা', 'ইংরেজি'];
      const p4 = ['ধর্ম শিক্ষা', 'সমন্বিত (সা.বি. ও প্রা.বি.)', 'ধর্ম শিক্ষা', 'শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা', GROUP][dayIdx];
      subjects = [...core, p4];
    } else {
      const coreByClass = {
        '3': ['বাংলা', 'ইংরেজি', 'গণিত'],
        '4': ['গণিত', 'বাংলা', 'ইংরেজি'],
        '5': ['ইংরেজি', 'গণিত', 'বাংলা'],
      };
      const tailByClass = {
        '3': [['বিজ্ঞান', 'কাবিং'], ['বিজ্ঞান', 'শিল্পকলা'], ['ধর্ম শিক্ষা', 'বিজ্ঞান'], ['বাংলাদেশ ও বিশ্বপরিচয়', 'শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা'], ['বাংলাদেশ ও বিশ্বপরিচয়', 'ধর্ম শিক্ষা']],
        '4': [['ধর্ম শিক্ষা', 'বিজ্ঞান'], ['বিজ্ঞান', 'বাংলাদেশের সংস্কৃতি'], ['বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান'], ['ধর্ম শিক্ষা', 'খেলাধুলা'], ['বাংলাদেশ ও বিশ্বপরিচয়', 'খেলাধুলা']],
        '5': [['বিজ্ঞান', 'শিল্পকলা'], ['বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান'], ['ধর্ম শিক্ষা', 'শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা'], ['বিজ্ঞান', 'ধর্ম শিক্ষা'], ['বাংলাদেশ ও বিশ্বপরিচয়', 'কাবিং']],
      };
      subjects = [...coreByClass[classKey], ...(tailByClass[classKey][dayIdx] || [])];
    }
    const outN = subjects.slice(0, periods).map((s) => ({ s, t: '' }));
    while (outN.length < periods) outN.push({ s: '', t: '' });
    return outN;
  }
  const pool = weightedPool(classKey);
  let ptr = (classIdx * 3 + dayIdx * 2) % pool.length;
  const out = []; let prev = '';
  for (let p = 0; p < periods; p++) {
    let subj = pool[ptr % pool.length];
    if (subj === prev) { ptr++; subj = pool[ptr % pool.length]; }
    out.push({ s: subj, t: '' });
    prev = subj; ptr += 2;
  }
  return out;
}
function buildRoutineObject() {
  const r = {};
  for (const sh of shifts()) {
    r[sh.id] = {};
    classesForShift(sh.id).forEach((c, ci) => {
      r[sh.id][c.key] = DAYS.map((_, di) => genDay(c.key, ci, di, sh.periods));
    });
  }
  return r;
}
function ensureRoutines() {
  if (!state.routine || typeof state.routine !== 'object') state.routine = {};
  for (const sh of shifts()) {
    if (!state.routine[sh.id]) state.routine[sh.id] = {};
    classesForShift(sh.id).forEach((c, ci) => {
      if (!Array.isArray(state.routine[sh.id][c.key]) || state.routine[sh.id][c.key].length !== DAYS.length) {
        state.routine[sh.id][c.key] = DAYS.map((_, di) => genDay(c.key, ci, di, sh.periods));
      } else {
        state.routine[sh.id][c.key].forEach((dayArr, di) => {
          if (!Array.isArray(dayArr)) { state.routine[sh.id][c.key][di] = genDay(c.key, ci, di, sh.periods); return; }
          while (dayArr.length < sh.periods) dayArr.push({ s: '', t: '' });
        });
      }
    });
  }
}
function getCell(shiftId, clsKey, dayIdx, periodIdx) {
  const day = state.routine?.[shiftId]?.[clsKey]?.[dayIdx];
  return (day && day[periodIdx]) || { s: '', t: '' };
}
function setCell(shiftId, clsKey, dayIdx, periodIdx, cell) {
  ensureRoutines();
  const arr = state.routine[shiftId][clsKey][dayIdx];
  while (arr.length <= periodIdx) arr.push({ s: '', t: '' });
  arr[periodIdx] = cell;
}
function assignTeachers() {
  if (!state.teachers.length) { toast('আগে “শিক্ষক তালিকা” পেজে শিক্ষক যোগ করুন'); return 0; }
  ensureRoutines();
  let n = 0;
  for (const sh of shifts()) {
    classesForShift(sh.id).forEach((c) => {
      DAYS.forEach((_, di) => {
        for (let p = 0; p < sh.periods; p++) {
          const cell = getCell(sh.id, c.key, di, p);
          if (!cell.s) continue;
          const prefe = state.teachers.filter((t) => t.subject && cell.s.includes(t.subject.replace(/^(প্রধান)\s*/, '')) && !/প্রধান/.test(t.subject));
          const poolT = prefe.length ? prefe : state.teachers;
          const pick = poolT[(di * 3 + p * 2 + String(cell.s).length) % poolT.length];
          setCell(sh.id, c.key, di, p, { s: cell.s, t: pick.name });
          n++;
        }
      });
    });
  }
  save(); return n;
}

/* ---------- navigation ---------- */
function showSection(id) {
  document.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.id === 'sec-' + id));
  document.querySelectorAll('.mainnav button').forEach((b) => b.classList.toggle('active', b.dataset.section === id));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- school chrome ---------- */
function schoolName() { return state.school.name.trim() || 'চাঁপাতলা সরকারি প্রাথমিক বিদ্যালয়'; }
function schoolMeta() {
  const parts = [state.school.type.trim(), state.school.upazila.trim() && 'উপজেলা: ' + state.school.upazila.trim(), state.school.district.trim() && 'জেলা: ' + state.school.district.trim()].filter(Boolean);
  return parts.join(' · ') || 'সরকারি প্রাথমিক বিদ্যালয়';
}
/* প্রিন্ট হেডারে বিদ্যালয়ের নামের পরের অবস্থান লাইন: "মনিরামপুর, যশোর।" */
function printPlaceLine() {
  const u = state.school.upazila.trim(), d = state.school.district.trim();
  if (u && d) return u + ', ' + d + '।';
  if (u || d) return (u || d) + '।';
  return '';
}
function printSubHTML() {
  /* নামের পর শুধু অবস্থান লাইন থাকবে (মনিরামপুর, যশোর।) — ধরন আলাদা করে আর লিখব না */
  return esc(printPlaceLine());
}
function renderChrome() {
  $('brandSchool').textContent = schoolName();
  $('heroSchoolName').textContent = schoolName();
  $('heroSchoolMeta').textContent = schoolMeta();
  $('footSchool').textContent = schoolName();
  $('yearBadge').textContent = state.school.year || '২০২৭';
}

/* ---------- routine view ---------- */
function renderTabs() {
  resolveView();
  $('shiftTabs').innerHTML = shifts().map((s) =>
    `<button type="button" role="tab" data-shift="${s.id}" class="${state.view.shift === s.id ? 'active' : ''}">${esc(s.label)}</button>`).join('');
  $('classTabs').innerHTML = classesForShift(state.view.shift).map((c) =>
    `<button type="button" role="tab" data-cls="${c.key}" class="${state.view.cls === c.key ? 'active' : ''}">${esc(c.label)}</button>`).join('');
  $('afternoonSettings').hidden = true;
  const napeNote = $('napeTimeNote');
  if (napeNote) napeNote.hidden = state.settings.shiftMode !== 'double';
}
function routineTableHTML(shiftId, clsKey, interactive) {
  const shift = shiftById(shiftId);
  const cols = columnsFor(shift);
  const head = cols.map((c) => c.type === 'break'
    ? `<th>${esc(c.label)}<small>${fmtTimeRange(c.start, c.end)}</small></th>`
    : `<th>${esc(c.label)}<small>${fmtTimeRange(c.start, c.end)}</small></th>`).join('');
  const body = DAYS.map((day, di) => {
    const cells = cols.map((c) => {
      if (c.type !== 'period') return `<td class="break-col">${c.type === 'assembly' ? 'সমাবেশ<br>' : ''}${fmtTimeWithWord(c.start)}<br>–<br>${fmtTimeWithWord(c.end)}</td>`;
      const cell = getCell(shiftId, clsKey, di, c.idx);
      const locked = interactive ? '' : ' style="cursor:default"';
      return `<td class="cell${cell.s ? '' : ' empty'}${interactive ? '' : ' locked'}"${interactive ? ` data-shift="${shiftId}" data-cls="${clsKey}" data-day="${di}" data-period="${c.idx}" tabindex="0" role="button" aria-label="${esc(day)} ${esc(c.label)} সম্পাদনা করুন"` : locked}>
        ${cell.s ? `<span class="subj">${esc(cell.s)}</span>` : '<span class="subj">—</span>'}
        ${cell.t ? `<span class="teach">${esc(cell.t)}</span>` : ''}
      </td>`;
    }).join('');
    return `<tr><th scope="row">${esc(day)}</th>${cells}</tr>`;
  }).join('');
  return `<table class="routine"><thead><tr><th>বার \\ পিরিয়ড</th>${head}</tr></thead><tbody>${body}</tbody></table>`;
}
function renderRoutine() {
  resolveView(); ensureRoutines();
  const shift = shiftById(state.view.shift);
  const cls = CLASS_DEFS.find((c) => c.key === state.view.cls);
  $('routineHeading').textContent = schoolName() + ' — সাপ্তাহিক ক্লাস রুটিন';
  $('routineMeta').textContent = `${shift.label} · ${cls ? cls.label : ''} · শিক্ষাবর্ষ ${state.school.year || '২০২৭'} · ${schoolMeta()}`;
  $('routineTableWrap').innerHTML = routineTableHTML(shift.id, state.view.cls, true);
  renderStats();
}
function renderStats() {
  $('statTeachers').textContent = bn(state.teachers.length);
  $('statClasses').textContent = bn(classes().length);
  $('statNotices').textContent = bn(NOTICES.length);
  $('statLessons').textContent = bn(LESSONS.length);
  if ($('statStudents')) $('statStudents').textContent = bn(ALL_STUDENTS.length);
}

/* ---------- cell editor ---------- */
let editing = null;
function openCellEditor(shiftId, clsKey, dayIdx, periodIdx) {
  editing = { shiftId, clsKey, dayIdx, periodIdx };
  const shift = shiftById(shiftId);
  const cls = CLASS_DEFS.find((c) => c.key === clsKey);
  const cell = getCell(shiftId, clsKey, dayIdx, periodIdx);
  $('cellTitle').textContent = `${cls ? cls.label : ''} · ${DAYS[dayIdx]} · পিরিয়ড ${bn(periodIdx + 1)} (${shift.label})`;
  $('cellSubject').value = cell.s || '';
  const sel = $('cellTeacherSelect');
  sel.innerHTML = '<option value="">— শিক্ষক নির্বাচন করুন —</option>' + state.teachers.map((t) =>
    `<option value="${esc(t.name)}">${esc(t.name)}${(t.designation || t.subject) ? ' (' + esc(t.designation || t.subject) + ')' : ''}</option>`).join('');
  const inList = state.teachers.some((t) => t.name === cell.t);
  sel.value = inList ? cell.t : '';
  $('cellTeacherText').value = (!inList && cell.t) ? cell.t : '';
  const dlg = $('cellDialog');
  if (!dlg.open) dlg.showModal();
  $('cellSubject').focus();
}
function closeCellEditor() { const d = $('cellDialog'); if (d.open) d.close(); editing = null; }
function saveCellEditor() {
  if (!editing) return;
  const subj = $('cellSubject').value.trim();
  const teach = $('cellTeacherText').value.trim() || $('cellTeacherSelect').value;
  setCell(editing.shiftId, editing.clsKey, editing.dayIdx, editing.periodIdx, { s: subj, t: teach });
  save(); renderRoutine(); renderTeacherList(); renderTeacherRoutine();
  closeCellEditor(); toast('ঘর আপডেট করা হয়েছে');
}

/* ---------- teachers ---------- */
function teacherPeriodCount(name) {
  let n = 0;
  for (const sh of shifts()) for (const c of classesForShift(sh.id)) for (let di = 0; di < DAYS.length; di++)
    for (let p = 0; p < sh.periods; p++) if (getCell(sh.id, c.key, di, p).t === name) n++;
  return n;
}
function renderTeacherList() {
  $('teacherCount').textContent = bn(state.teachers.length);
  const body = $('teacherListBody');
  if (!state.teachers.length) {
    body.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted)">এখনো কোনো শিক্ষক যোগ করা হয়নি। উপরের ফর্ম থেকে যোগ করুন।</td></tr>';
  } else {
    body.innerHTML = state.teachers.map((t, i) =>
      `<tr><td class="center">${bn(i + 1)}</td><td><strong>${esc(t.name)}</strong></td><td>${esc(t.designation || '—')}</td><td>${esc(t.subject || '—')}</td><td class="center">${bn(teacherPeriodCount(t.name))}টি</td><td class="center"><button type="button" class="mini-btn" data-del-teacher="${esc(t.id)}">মুছুন</button></td></tr>`).join('');
  }
  const sel = $('teacherRoutineSelect');
  const prev = sel.value;
  sel.innerHTML = state.teachers.length
    ? state.teachers.map((t) => `<option value="${esc(t.name)}">${esc(t.name)}${(t.designation || t.subject) ? ' — ' + esc(t.designation || t.subject) : ''}</option>`).join('')
    : '<option value="">(শিক্ষক যোগ করুন)</option>';
  if (state.teachers.some((t) => t.name === prev)) sel.value = prev;
  renderStats();
}
function renderTeacherRoutine() {
  const wrap = $('teacherRoutineWrap');
  const name = $('teacherRoutineSelect').value;
  if (!name) { wrap.innerHTML = '<p class="hint">শিক্ষক তালিকায় নাম যোগ করলে এখানে তাঁর আলাদা রুটিন দেখা যাবে।</p>'; return; }
  const blocks = [];
  for (const sh of shifts()) {
    for (const c of classesForShift(sh.id)) {
      let has = false;
      for (let di = 0; di < DAYS.length && !has; di++) for (let p = 0; p < sh.periods; p++)
        if (getCell(sh.id, c.key, di, p).t === name && getCell(sh.id, c.key, di, p).s) has = true;
      if (!has) continue;
      const cols = columnsFor(sh).filter((x) => x.type === 'period');
      const head = cols.map((x) => `<th>${esc(x.label)}<small>${fmtTimeRange(x.start, x.end)}</small></th>`).join('');
      const rows = DAYS.map((day, di) => {
        const cells = cols.map((x) => {
          const cell = getCell(sh.id, c.key, di, x.idx);
          return cell.t === name && cell.s
            ? `<td><span class="subj">${esc(cell.s)}</span></td>`
            : '<td style="color:#c3d0c7">·</td>';
        }).join('');
        return `<tr><th scope="row">${esc(day)}</th>${cells}</tr>`;
      }).join('');
      blocks.push(`<h4 style="margin:16px 0 6px;color:var(--green-900)">${esc(sh.label)} — ${esc(c.label)}</h4><div class="table-wrap" style="box-shadow:none"><table class="routine"><thead><tr><th>বার</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`);
    }
  }
  wrap.innerHTML = blocks.length ? blocks.join('') : '<p class="hint">এই শিক্ষকের নামে এখনো কোনো পিরিয়ড বসানো হয়নি। রুটিন পেজে ঘর এডিট করে বা “শিক্ষক বসান” বোতামে তাঁকে অ্যাসাইন করুন।</p>';
}
function addTeacher() {
  const name = $('teacherName').value.trim();
  if (!name) { toast('শিক্ষকের নাম লিখুন'); $('teacherName').focus(); return; }
  state.teachers.push({ id: uid(), name, subject: $('teacherSubject').value.trim() });
  $('teacherName').value = ''; $('teacherSubject').value = '';
  save(); renderTeacherList(); renderTeacherRoutine();
  toast('শিক্ষক যোগ করা হয়েছে: ' + name);
}

/* ---------- lessons & notices ---------- */
function fillFilter(selectId, values, allLabel) {
  const el = $(selectId);
  el.innerHTML = `<option value="all">${esc(allLabel)}</option>` + values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
}
function lessonCard(l, idx) {
  return `<article class="info-card">
    <h3>${esc(l.title)}</h3>
    <div class="tags"><span class="tag">${esc(l.clsLabel)}</span><span class="tag">${esc(l.subject)}</span><span class="tag">${esc(l.duration)}</span><span class="sample-badge">নমুনা কাঠামো</span></div>
    <details>
      <summary>পূর্ণ পাঠ পরিকল্পনা দেখুন</summary>
      <p><strong>শিখনফল:</strong></p>
      <ul>${l.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      <p><strong>উপকরণ:</strong> ${esc(l.materials.join(', '))}</p>
      <p><strong>ধাপসমূহ:</strong></p>
      <ul>${l.steps.map((s) => `<li><strong>${esc(s.name)} (${esc(s.time)}):</strong> শিক্ষক — ${esc(s.teacher)} শিক্ষার্থী — ${esc(s.student)}</li>`).join('')}</ul>
      <p><strong>মূল্যায়ন:</strong> ${esc(l.evaluation)}</p>
      <p><strong>বাড়ির কাজ:</strong> ${esc(l.homework)}</p>
    </details>
    <div class="toolbar" style="margin:12px 0 0"><button type="button" class="btn" data-print-lesson="${idx}">🖨 এই পরিকল্পনা প্রিন্ট করুন</button></div>
  </article>`;
}
function filteredLessons() {
  const qEl = $('lessonSearch'), cfEl = $('lessonClassFilter'), sfEl = $('lessonSubjectFilter');
  const q = (qEl ? qEl.value : '').trim().toLowerCase();
  const cf = cfEl ? cfEl.value : 'all';
  const sf = sfEl ? sfEl.value : 'all';
  return LESSONS.filter((l) =>
    (cf === 'all' || l.clsLabel === cf) &&
    (sf === 'all' || l.subject === sf) &&
    (!q || (l.title + l.subject + l.clsLabel).toLowerCase().includes(q)));
}
function renderLessons() {
  const list = filteredLessons();
  $('lessonGrid').innerHTML = list.length ? list.map((l) => lessonCard(l, LESSONS.indexOf(l))).join('') : '<div class="empty-state">মিলে যাওয়া পাঠ পরিকল্পনা পাওয়া যায়নি। ফিল্টার বদলে দেখুন।</div>';
}
function lessonPrintHTML(l) {
  const stepsRows = (l.steps || []).map((s) => `<tr><td>${esc(s.name)}<br><small>${esc(s.time || '')}</small></td><td>${esc(s.teacher)}</td><td>${esc(s.student)}</td></tr>`).join('');
  return `<div class="p-head"><div class="p-school">${esc(schoolName())}</div><div class="p-sub">${printSubHTML()}</div></div><div class="p-title">${esc(l.title)}</div><p class="p-meta">${esc(l.clsLabel)} · ${esc(l.subject)} · সময়: ${esc(l.duration || '')} · নমুনা পাঠ পরিকল্পনা</p><p class="p-sec">শিখনফল</p><ul>${(l.objectives || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ul><p class="p-sec">উপকরণ</p><p>${esc((l.materials || []).join(', '))}</p><p class="p-sec">ধাপসমূহ</p><table><thead><tr><th>ধাপ</th><th>শিক্ষকের কার্যাবলী</th><th>শিক্ষার্থীর কার্যাবলী</th></tr></thead><tbody>${stepsRows}</tbody></table><p class="p-sec">মূল্যায়ন</p><p>${esc(l.evaluation || '')}</p><p class="p-sec">বাড়ির কাজ</p><p>${esc(l.homework || '')}</p><div class="p-foot"><span>শ্রেণি শিক্ষক: ……………………</span><span>প্রধান শিক্ষক: ……………………</span></div>`;
}
function printLesson(idx) {
  const l = LESSONS[idx];
  if (!l) return;
  $('printSheet').innerHTML = lessonPrintHTML(l);
  window.print();
}
function printAllLessons() {
  const list = filteredLessons();
  if (!list.length) { toast('প্রিন্ট করার মতো কোনো পাঠ পরিকল্পনা নেই — ফিল্টার বদলে দেখুন'); return; }
  $('printSheet').innerHTML = list.map((l) => `<div style="page-break-after:always">${lessonPrintHTML(l)}</div>`).join('');
  window.print();
}
function noticeCard(n) {
  return `<article class="info-card">
    <h3>${esc(n.title)}</h3>
    <div class="tags"><span class="tag">${esc(n.cat)}</span>${n.sample ? '<span class="sample-badge">নমুনা</span>' : ''}</div>
    <p class="meta">${esc(n.date)} · স্মারক: ${esc(n.ref)} · ${esc(n.org)}</p>
    <p>${esc(n.summary)}</p>
  </article>`;
}
function renderNotices() {
  const q = $('noticeSearch').value.trim().toLowerCase();
  const cf = $('noticeCatFilter').value || 'all';
  const list = NOTICES.filter((n) => (cf === 'all' || n.cat === cf) && (!q || (n.title + n.summary).toLowerCase().includes(q)));
  $('noticeGrid').innerHTML = list.length ? list.map(noticeCard).join('') : '<div class="empty-state">মিলে যাওয়া নোটিশ পাওয়া যায়নি।</div>';
}
function renderHomePreviews() {
  $('homeNotices').innerHTML = NOTICES.slice(0, 3).map((n) =>
    `<div class="mini-item"><strong>${esc(n.title)}</strong><span>${esc(n.cat)} · ${esc(n.date)}</span></div>`).join('');
  $('homeLessons').innerHTML = LESSONS.slice(0, 3).map((l) =>
    `<div class="mini-item"><strong>${esc(l.title)}</strong><span>${esc(l.clsLabel)} · ${esc(l.subject)}</span></div>`).join('');
}

/* ---------- students & results ---------- */
const TERM_LABELS = ['১ম প্রান্তিক পরীক্ষা', '২য় প্রান্তিক পরীক্ষা', '৩য় প্রান্তিক পরীক্ষা'];
let selectedStudentId = '';
function normalizeSearch(s) {
  return String(s || '').replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d))).toLowerCase();
}
function fmtVal(v) { return (v === null || v === undefined || v === '') ? '—' : bn(String(v)); }
function filterStudents() {
  const searchEl = $('resultSearch'), classEl = $('resultClassFilter'), sortEl = $('resultSort');
  const q = normalizeSearch(searchEl ? searchEl.value : '').trim();
  const cf = classEl ? classEl.value : 'all';
  const sort = sortEl ? sortEl.value : 'roll';
  const rollQuery = /^\d+$/.test(q) ? q : '';
  const list = ALL_STUDENTS.filter((st) => {
    if (cf !== 'all' && st.cls !== cf) return false;
    if (!q) return true;
    if (rollQuery) return normalizeSearch(st.roll) === rollQuery;
    return normalizeSearch(st.name).includes(q);
  });
  const rollNum = (st) => parseInt(normalizeSearch(st.roll), 10) || 0;
  if (sort === 'rank') {
    list.sort((a, b) => {
      const ra = (a.rank === null || a.rank === undefined) ? Infinity : Number(a.rank);
      const rb = (b.rank === null || b.rank === undefined) ? Infinity : Number(b.rank);
      return ra - rb || (parseInt(a.cls, 10) - parseInt(b.cls, 10)) || (rollNum(a) - rollNum(b));
    });
  } else if (sort === 'name') {
    list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'bn') || (parseInt(a.cls, 10) - parseInt(b.cls, 10)) || (rollNum(a) - rollNum(b)));
  } else {
    list.sort((a, b) => (parseInt(a.cls, 10) - parseInt(b.cls, 10)) || (rollNum(a) - rollNum(b)));
  }
  return list;
}
function resultBlocks(st) {
  const terms = Array.isArray(st.terms) ? st.terms : [];
  const blocks = TERM_LABELS.map((label, i) => ({ label, data: terms[i] || { marks: [], total: null, gpa: null } }));
  blocks.push({ label: 'প্রান্তিক গড়', data: st.avg || { marks: [], total: null, gpa: null } });
  return blocks;
}
function resultTableHTML(st) {
  const blocks = resultBlocks(st);
  const subjIdx = RESULT_SUBJECTS_LIST.map((_, i) => i).filter((i) => blocks.some((b) => b.data && Array.isArray(b.data.marks) && b.data.marks[i] !== null && b.data.marks[i] !== undefined && b.data.marks[i] !== ''));
  if (!subjIdx.length) return '';
  const head = blocks.map((b) => `<th>${esc(b.label)}</th>`).join('');
  const rows = subjIdx.map((i) => `<tr><th scope="row">${esc(RESULT_SUBJECTS_LIST[i])}</th>${blocks.map((b) => `<td>${fmtVal(b.data && b.data.marks ? b.data.marks[i] : null)}</td>`).join('')}</tr>`).join('');
  const totalRow = `<tr><th scope="row">মোট</th>${blocks.map((b) => `<td><strong>${fmtVal(b.data ? b.data.total : null)}</strong></td>`).join('')}</tr>`;
  const hasGpa = blocks.some((b) => b.data && b.data.gpa !== null && b.data.gpa !== undefined && b.data.gpa !== '');
  const gpaRow = hasGpa ? `<tr><th scope="row">জিপিএ ও গ্রেড</th>${blocks.map((b) => `<td>${fmtVal(b.data ? b.data.gpa : null)}</td>`).join('')}</tr>` : '';
  return `<table class="result-table"><thead><tr><th>বিষয়</th>${head}</tr></thead><tbody>${rows}${totalRow}${gpaRow}</tbody></table>`;
}
function resultDetailHTML(st) {
  const table = resultTableHTML(st);
  const btn = `<div class="toolbar" style="margin:12px 0 0"><button type="button" class="btn" data-print-result="${esc(st.cls)}|${esc(st.roll)}">🖨 রেজাল্ট প্রিন্ট করুন</button><button type="button" class="btn primary" data-download-pdf="${esc(st.cls)}|${esc(st.roll)}">📄 রেজাল্ট শিট (PDF) ডাউনলোড করুন</button><button type="button" class="btn primary" data-download-card="${esc(st.cls)}|${esc(st.roll)}">📄 রেজাল্ট কার্ড (.docx)</button></div>`;
  if (!table) return `<p class="hint">এই শিক্ষার্থীর প্রান্তিক মূল্যায়নের নম্বর এখনো রেজিস্টারে বসানো হয়নি।</p>${btn}`;
  return `<div class="table-wrap">${table}</div>${btn}`;
}
function renderResults() {
  const wrap = $('resultList');
  if (!wrap) return;
  const list = filterStudents();
  const countEl = $('resultCount');
  if (countEl) countEl.textContent = bn(list.length) + ' জন';
  if (!ALL_STUDENTS.length) { wrap.innerHTML = '<div class="empty-state">শিক্ষার্থীর ডেটা এখনো যোগ করা হয়নি।</div>'; return; }
  if (!list.length) { wrap.innerHTML = '<div class="empty-state">সার্চের সঙ্গে মিলে যাওয়া শিক্ষার্থী পাওয়া যায়নি। নাম বা রোল বদলে চেষ্টা করুন।</div>'; return; }
  wrap.innerHTML = list.map((st) => {
    const id = st.cls + '-' + st.roll;
    const selected = selectedStudentId === id;
    const rankTag = (st.rank !== null && st.rank !== undefined) ? `<span class="tag">স্থান ${esc(fmtVal(st.rank))}</span>` : '';
    const avgTag = (st.avg && st.avg.total !== null && st.avg.total !== undefined) ? `<span class="tag">গড় মোট ${esc(fmtVal(st.avg.total))}</span>` : '';
    return `<article class="student-card"><button type="button" class="student-head" data-student="${esc(id)}" aria-expanded="${selected}"><strong>${esc(st.name)}</strong><span class="tag">${esc(st.clsLabel)}</span><span class="tag">রোল ${esc(bn(String(st.roll)))}</span>${rankTag}${avgTag}<span class="spacer"></span><span aria-hidden="true">${selected ? '▴' : '▾'}</span></button>${selected ? `<div class="student-detail">${resultDetailHTML(st)}</div>` : ''}</article>`;
  }).join('');
}
function printResult(st) {
  const hasRank = st.rank !== null && st.rank !== undefined;
  const gradeGuide = `<div class="print-grade-box">
    <strong>গ্রেড নির্দেশিকা</strong>
    <table class="print-grade-table">
      <tr><th>শতকরা নম্বর</th><th>গ্রেড</th><th>শিখন অর্জন</th></tr>
      <tr><td>৮০%-১০০%</td><td>A</td><td>অতি উত্তম</td></tr>
      <tr><td>৬০%-৭৯%</td><td>B</td><td>উত্তম</td></tr>
      <tr><td>৪০%-৫৯%</td><td>C</td><td>সন্তোষজনক</td></tr>
      <tr><td>০%-৩৯%</td><td>D</td><td>সহায়তা প্রয়োজন</td></tr>
    </table>
  </div>`;
  const sigRow = `<div class="print-signatures">
    <div class="print-sig"><div class="sig-line"></div><div class="sig-label">শ্রেণি শিক্ষক</div></div>
    <div class="print-sig"><div class="sig-line"></div><div class="sig-label">প্রধান শিক্ষক</div></div>
    <div class="print-sig"><div class="sig-line"></div><div class="sig-label">অভিভাবক</div></div>
  </div>`;
  $('printSheet').innerHTML = `<div class="print-result-sheet">
    <div class="p-head"><div class="p-school">${esc(schoolName())}</div><div class="p-sub">${printSubHTML()}</div></div>
    ${gradeGuide}
    <div class="p-title">শিক্ষার্থীর রেজাল্ট — প্রান্তিক মূল্যায়ন ২০২৬</div>
    <p class="p-meta">${esc(st.name)} · ${esc(st.clsLabel)} · রোল ${esc(bn(String(st.roll)))}${hasRank ? ' · স্থান ' + esc(fmtVal(st.rank)) : ''}</p>
    ${resultTableHTML(st) || '<p class="p-meta">এই শিক্ষার্থীর নম্বর এখনো রেজিস্টারে বসানো হয়নি।</p>'}
    ${sigRow}
  </div>`;
  window.print();
}

/* ---------- tree plantation ---------- */
function renderTrees() {
  const sec = $('treeEntries');
  if (!sec) return;
  if (!TREE_INFO || !Array.isArray(TREE_INFO.entries) || !TREE_INFO.entries.length) {
    sec.innerHTML = '<div class="empty-state">বৃক্ষরোপণের তথ্য এখনো যোগ করা হয়নি।</div>';
    return;
  }
  const t = TREE_INFO.totals || {}, m = TREE_INFO.meta || {};
  if ($('treeStatPlanted')) $('treeStatPlanted').textContent = bn(t.planted ?? 0);
  if ($('treeStatAlive')) $('treeStatAlive').textContent = bn(t.alive ?? 0);
  if ($('treeStatSpecies')) $('treeStatSpecies').textContent = bn(t.species ?? 0);
  if ($('treeStatEntries')) $('treeStatEntries').textContent = bn(t.entries ?? 0);
  const metaBits = [m.institution, m.district && 'জেলা: ' + m.district, m.upazila && 'উপজেলা: ' + m.upazila, m.union && 'ইউনিয়ন: ' + m.union, m.village && 'গ্রাম: ' + m.village].filter(Boolean);
  const treeMetaEl = $('treeMeta');
  if (treeMetaEl) treeMetaEl.textContent = metaBits.join(' · ');
  const spWrap = $('treeSpeciesWrap');
  if (spWrap) {
    const rows = (TREE_INFO.speciesTotals || []).map((s) => `<tr><td>${esc(s.name)}</td><td class="center"><strong>${esc(fmtVal(s.count))}টি</strong></td></tr>`).join('');
    spWrap.innerHTML = `<table class="data-table"><thead><tr><th>প্রজাতি</th><th class="center">চারার সংখ্যা</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  const mc = $('treeMetaCard');
  if (mc) {
    const items = [['রোপণের তারিখ', m.date ? bn(m.date) : '—'], ['প্রথম পরিচর্যা', m.careDate ? bn(m.careDate) : '—'], ['অবস্থান', m.location || '—'], ['মনিটরিং অফিসার', m.monitor || '—']];
    mc.innerHTML = items.map(([k, v]) => `<div class="mini-item"><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('');
  }
  sec.innerHTML = TREE_INFO.entries.map((e) => {
    const sp = (e.species || []).map((s) => `${esc(s.name || 'প্রজাতির নাম ছকে নেই')} — ${esc(fmtVal(s.count))}টি`).join(', ') || '—';
    return `<article class="info-card"><h3>${esc(bn(String(e.serial)))}. ${esc(e.who)}</h3><div class="tags"><span class="tag">রোপণ ${esc(fmtVal(e.planted))}টি</span><span class="tag">জীবিত ${esc(fmtVal(e.alive))}টি</span>${e.status ? `<span class="sample-badge">${esc(e.status)}</span>` : ''}</div><p><strong>প্রজাতি:</strong> ${sp}</p>${e.caretaker ? `<p class="meta">পরিচর্যাকারী: ${esc(e.caretaker)}</p>` : ''}</article>`;
  }).join('');
}
function printTrees() {
  if (!TREE_INFO) return;
  const m = TREE_INFO.meta || {}, t = TREE_INFO.totals || {};
  const spRows = (TREE_INFO.speciesTotals || []).map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(fmtVal(s.count))}</td></tr>`).join('');
  const eRows = TREE_INFO.entries.map((e) => `<tr><td>${esc(bn(String(e.serial)))}</td><td>${esc(e.who)}</td><td>${(e.species || []).map((s) => `${esc(s.name || '—')} ${esc(fmtVal(s.count))}টি`).join(', ')}</td><td>${esc(fmtVal(e.planted))}</td><td>${esc(fmtVal(e.alive))}</td><td>${esc(e.status || '—')}</td></tr>`).join('');
  $('printSheet').innerHTML = `<div class="p-head"><div class="p-school">${esc(schoolName())}</div><div class="p-sub">${printSubHTML()}</div></div><div class="p-title">বৃক্ষরোপণ সারাংশ — ২০২৬</div><p class="p-meta">সরকারের ‘৫ বছরে ২৫ কোটি’ বৃক্ষরোপণ কর্মসূচি · ${esc(m.district || '')} জেলা, ${esc(m.upazila || '')} উপজেলা · রোপণ ${esc(fmtVal(t.planted))}টি, জীবিত ${esc(fmtVal(t.alive))}টি</p><table><thead><tr><th>প্রজাতি</th><th>সংখ্যা</th></tr></thead><tbody>${spRows}</tbody></table><table style="margin-top:14px"><thead><tr><th>ক্রমিক</th><th>প্রতিষ্ঠান/পরিচর্যাকারী</th><th>প্রজাতি (সংখ্যা)</th><th>রোপণ</th><th>জীবিত</th><th>অবস্থা</th></tr></thead><tbody>${eRows}</tbody></table><div class="p-foot"><span>মনিটরিং অফিসার: ${esc(m.monitor || '—')}</span><span>প্রধান শিক্ষক: ……………………</span></div>`;
  window.print();
}

/* ---------- result card DOCX generation (client-side, no server) ---------- */
const CRC32_TABLE = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function zipStore(files) {
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
  const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0, true);
    local.setUint16(8, 0, true); local.setUint16(10, dosTime, true); local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true); local.setUint16(28, 0, true);
    parts.push(new Uint8Array(local.buffer), nameBytes, data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true);
    cen.setUint16(8, 0, true); cen.setUint16(10, 0, true); cen.setUint16(12, dosTime, true); cen.setUint16(14, dosDate, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true);
    cen.setUint16(28, nameBytes.length, true); cen.setUint16(30, 0, true); cen.setUint16(32, 0, true);
    cen.setUint16(34, 0, true); cen.setUint16(36, 0, true); cen.setUint32(38, 0, true); cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  let centralSize = 0;
  for (const c of central) centralSize += c.length;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true); end.setUint32(16, offset, true);
  const all = new Uint8Array(offset + centralSize + 22);
  let pos = 0;
  for (const chunk of parts.concat(central, [new Uint8Array(end.buffer)])) { all.set(chunk, pos); pos += chunk.length; }
  return all;
}
function docxPara(text, opts) {
  const o = opts || {};
  const jc = o.align ? `<w:jc w:val="${o.align}"/>` : '';
  const spacing = o.spaceAfter !== undefined ? `<w:spacing w:after="${o.spaceAfter}"/>` : '';
  const fonts = '<w:rFonts w:ascii="Kalpurush" w:hAnsi="Kalpurush" w:cs="Kalpurush"/>';
  const b = o.bold ? '<w:b/><w:bCs/>' : '';
  const sz = o.size ? `<w:sz w:val="${o.size}"/><w:szCs w:val="${o.size}"/>` : '';
  const u = o.underline ? '<w:u w:val="single"/>' : '';
  return `<w:p><w:pPr>${jc}${spacing}</w:pPr><w:r><w:rPr>${fonts}${b}${sz}${u}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
}
function docxCell(text, opts) {
  const o = opts || {};
  const tcPr = `<w:tcPr>${o.gridSpan ? `<w:gridSpan w:val="${o.gridSpan}"/>` : ''}${o.vMerge ? '<w:vMerge w:val="restart"/>' : ''}${o.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.shade}"/>` : ''}</w:tcPr>`;
  return `<w:tc>${tcPr}${docxPara(text, o)}</w:tc>`;
}
function docxCellHtml(innerXml, opts) {
  const o = opts || {};
  const tcPr = `<w:tcPr>${o.gridSpan ? `<w:gridSpan w:val="${o.gridSpan}"/>` : ''}${o.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.shade}"/>` : ''}</w:tcPr>`;
  return `<w:tc>${tcPr}${innerXml}</w:tc>`;
}
function docxTable(rowsXml, colWidths, borders) {
  const grid = colWidths.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  const bdr = borders === false
    ? '<w:top w:val="nil" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="nil" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="nil" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="nil" w:sz="0" w:space="0" w:color="auto"/><w:insideH w:val="nil" w:sz="0" w:space="0" w:color="auto"/><w:insideV w:val="nil" w:sz="0" w:space="0" w:color="auto"/>'
    : '<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>';
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${bdr}</w:tblBorders></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${rowsXml}</w:tbl>`;
}
function gradeLetter(pct) {
  if (pct === null || pct === undefined || isNaN(pct)) return '—';
  if (pct >= 80) return 'A';
  if (pct >= 60) return 'B';
  if (pct >= 40) return 'C';
  return 'D';
}
const CARD_SUBJECT_LABELS = ['বাংলা', 'ইংরেজি', 'গণিত', 'বিজ্ঞান', 'বাংলাদেশ ও বিশ্ব পরিচয়', 'ধর্মশিক্ষা', 'শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা', 'শিল্পকলা'];
function cardSubjectRows(st) {
  const row = (label, idx, full) => ({ label: full ? `${label} (${full})` : label, idx, full });
  if (st.cls === '1' || st.cls === '2') {
    return [
      row('বাংলা', 0, '১০০'), row('ইংরেজি', 1, '১০০'), row('গণিত', 2, '১০০'),
      row('সামাজিক বিজ্ঞান ও বিজ্ঞান (সমন্বিত)', -1, '৫০'), row('ধর্মশিক্ষা', -1, '৫০'),
      row('শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা', -1, '৫০'), row('শিল্পকলা', -1, '৫০'),
    ];
  }
  const rows = [row('বাংলা', 0, '১০০'), row('ইংরেজি', 1, '১০০'), row('গণিত', 2, '১০০'), row('বিজ্ঞান', 3, null), row('বাংলাদেশ ও বিশ্ব পরিচয়', 4, null), row('ধর্মশিক্ষা', 5, null)];
  if (st.cls === '4') rows.push(row('বাংলাদেশের সংস্কৃতি', -1, null));
  rows.push(row('শারীরিক ও মানসিক স্বাস্থ্য শিক্ষা', -1, null), row('শিল্পকলা', -1, null));
  return rows;
}
function resultCardXml(st) {
  const shade = 'DDE8D0';
  const dot = '............';
  const markVal = (block, idx) => {
    if (idx < 0 || !block || !Array.isArray(block.marks)) return dot;
    return fmtVal(block.marks[idx]);
  };
  const headRow1 = '<w:tr>' + docxCell('বিষয় (পূর্ণমান)', { bold: true, shade, align: 'center', vMerge: true })
    + TERM_LABELS.map((t) => docxCell(t, { bold: true, shade, align: 'center', gridSpan: 1 })).join('')
    + docxCell('চূড়ান্ত ফলাফল', { bold: true, shade, align: 'center', gridSpan: 2 }) + '</w:tr>';
  const contCell = '<w:tc><w:tcPr><w:vMerge/></w:tcPr>' + docxPara('', {}) + '</w:tc>';
  const headRow2 = '<w:tr>' + contCell
    + ['মোট নম্বর', 'মোট নম্বর', 'মোট নম্বর'].map((t) => docxCell(t, { bold: true, shade, align: 'center' })).join('')
    + docxCell('প্রান্তিকের গড় নম্বর', { bold: true, shade, align: 'center' })
    + docxCell('বিষয় গ্রেড', { bold: true, shade, align: 'center' }) + '</w:tr>';
  const dataRows = cardSubjectRows(st).map((r) => {
    const avgVal = (r.idx >= 0 && st.avg && Array.isArray(st.avg.marks)) ? st.avg.marks[r.idx] : null;
    const grade = (r.full === '১০০' && typeof avgVal === 'number') ? gradeLetter(avgVal) : '—';
    return '<w:tr>' + docxCell(r.label, {})
      + [0, 1, 2].map((ti) => docxCell(markVal(st.terms && st.terms[ti], r.idx), { align: 'center' })).join('')
      + docxCell(markVal(st.avg, r.idx), { align: 'center' })
      + docxCell(grade, { align: 'center' }) + '</w:tr>';
  }).join('');
  const totalLabel = (st.cls === '1' || st.cls === '2') ? 'সর্বমোট নম্বর (৫০০)' : 'সর্বমোট নম্বর';
  const overallGrade = ((st.cls === '1' || st.cls === '2') && st.avg && typeof st.avg.total === 'number') ? gradeLetter((st.avg.total / 300) * 100) : '—';
  const totalRow = '<w:tr>' + docxCell(totalLabel, { bold: true })
    + [0, 1, 2].map((ti) => docxCell(fmtVal(st.terms && st.terms[ti] ? st.terms[ti].total : null), { bold: true, align: 'center' })).join('')
    + docxCell(fmtVal(st.avg ? st.avg.total : null), { bold: true, align: 'center' })
    + docxCell(overallGrade, { bold: true, align: 'center' }) + '</w:tr>';
  const marksTable = docxTable(headRow1 + headRow2 + dataRows + totalRow, [2600, 1400, 1400, 1400, 1500, 1100]);
  const attHead = '<w:tr>' + docxCell('উপস্থিতি', { bold: true, shade, align: 'center' }) + TERM_LABELS.map((t) => docxCell(t, { bold: true, shade, align: 'center' })).join('') + '</w:tr>';
  const attRows = ['মোট কার্যদিবস', 'শিক্ষার্থীর উপস্থিতি'].map((r) => '<w:tr>' + docxCell(r, { bold: true }) + [0, 1, 2].map(() => docxCell(dot, { align: 'center' })).join('') + '</w:tr>').join('');
  const attTable = docxTable(attHead + attRows, [2600, 2000, 2000, 2000]);
  const gradeRows = [['৮০%-১০০%', 'A', 'অতি উত্তম'], ['৬০%-৭৯%', 'B', 'উত্তম'], ['৪০%-৫৯%', 'C', 'সন্তোষজনক'], ['০%-৩৯%', 'D', 'সহায়তা প্রয়োজন']]
    .map(([p, g, r]) => '<w:tr>' + docxCell(p, { align: 'center' }) + docxCell(g, { align: 'center', bold: true }) + docxCell(r, {}) + '</w:tr>').join('');
  const gradeTable = docxTable('<w:tr>' + docxCell('শতকরা নম্বর', { bold: true, shade, align: 'center' }) + docxCell('গ্রেড', { bold: true, shade, align: 'center' }) + docxCell('শিখন অর্জন', { bold: true, shade, align: 'center' }) + '</w:tr>' + gradeRows, [2200, 1400, 3600]);
  const sigCell = (label) => docxCellHtml(docxPara('........................', { align: 'center', spaceAfter: 120 }) + docxPara(label, { align: 'center' }), {});
  const sigTable = docxTable('<w:tr>' + sigCell('শ্রেণি শিক্ষকের স্বাক্ষর') + sigCell('প্রধান শিক্ষকের স্বাক্ষর') + sigCell('অভিভাবকের স্বাক্ষর') + '</w:tr>', [3200, 3200, 3200], false);
  const rankTxt = (st.rank !== null && st.rank !== undefined) ? fmtVal(st.rank) : '—';
  return docxPara(schoolName(), { align: 'center', bold: true, size: 36, spaceAfter: 40 })
    + docxPara(printPlaceLine(), { align: 'center', size: 24, spaceAfter: 120 })
    + docxPara('শিখন অগ্রগতি প্রতিবেদন', { align: 'center', bold: true, size: 32, spaceAfter: 40 })
    + docxPara('প্রান্তিক মূল্যায়ন রেজাল্ট কার্ড ২০২৬', { align: 'center', bold: true, size: 26, spaceAfter: 160 })
    + docxPara('শিক্ষার্থীর নাম: ' + st.name, { bold: true, size: 24, spaceAfter: 60 })
    + docxPara('শ্রেণি: ' + st.clsLabel + '        রোল: ' + bn(String(st.roll)) + '        স্থান: ' + rankTxt, { size: 24, spaceAfter: 60 })
    + docxPara('গ্রাম: ' + dot + '  পোস্ট: ' + dot + '  উপজেলা: ' + (state.school.upazila.trim() || dot) + '  জেলা: ' + (state.school.district.trim() || dot), { size: 22, spaceAfter: 60 })
    + docxPara('মোবাইল নম্বর: ' + dot, { size: 22, spaceAfter: 140 })
    + marksTable
    + docxPara('উপস্থিতি', { bold: true, size: 24, spaceAfter: 60 })
    + attTable
    + docxPara('গ্রেড নির্দেশিকা', { bold: true, size: 24, spaceAfter: 60 })
    + gradeTable
    + docxPara('শ্রেণি শিক্ষকের সার্বিক মতামত: ' + dot + dot, { size: 22, spaceAfter: 80 })
    + docxPara('শ্রেণি শিক্ষকের নাম: ' + dot + '        মোবাইল নম্বর: ' + dot, { size: 22, spaceAfter: 160 })
    + sigTable;
}
function buildResultCardsDocxBytes(students) {
  const enc = new TextEncoder();
  const contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  const docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  const borders = '<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>';
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:rPr><w:rFonts w:ascii="Kalpurush" w:hAnsi="Kalpurush" w:cs="Kalpurush"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>${borders}</w:tblBorders></w:tblPr></w:style></w:styles>`;
  const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const body = students.map((st) => resultCardXml(st)).join(pageBreak);
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="450" w:footer="450" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  return zipStore([
    { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { name: '_rels/.rels', data: enc.encode(rels) },
    { name: 'word/_rels/document.xml.rels', data: enc.encode(docRels) },
    { name: 'word/styles.xml', data: enc.encode(styles) },
    { name: 'word/document.xml', data: enc.encode(documentXml) },
  ]);
}
function downloadResultCards(students, filename) {
  if (!students.length) { toast('ডাউনলোড করার মতো শিক্ষার্থী নেই'); return; }
  const bytes = buildResultCardsDocxBytes(students);
  const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('রেজাল্ট কার্ড (.docx) তৈরি হয়েছে: ' + filename);
}
async function downloadResultSheetPDF(st) {
  if (!window.jspdf || !window.html2canvas) { toast('PDF নির্মাণের টুল লোড হচ্ছে…', 3000); return; }
  const btn = document.querySelector('[data-download-pdf="'+esc(st.cls)+'|'+esc(st.roll)+'"]');
  if (btn) btn.disabled = true;
  try {
    printResult(st);
    await new Promise(r => setTimeout(r, 300));
    const sheet = document.getElementById('printSheet');
    const canvas = await window.html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff', logging: false });
    const { jsPDF } = window.jspdf;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    const safeName = String(st.name).replace(/[^a-zA-Z০-৯০-৯]/g, '_');
    pdf.save('ResultSheet_' + st.cls + '_Roll' + String(st.roll).padStart(2,'0') + '_' + safeName + '.pdf');
  } catch (e) {
    toast('PDF তৈরি করতে সমস্যা হয়েছে');
    console.error(e);
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ---------- application letter ---------- */
let appSubject = 'ছুটির আবেদন';
function fmtDateInput(v) {
  if (!v) return '…………';
  const [y, m, d] = v.split('-');
  return bn(`${d}/${m}/${y}`);
}
function letterHTML() {
  const to = $('appTo').value.trim() || 'প্রধান শিক্ষক';
  const applicant = $('appApplicant').value.trim() || '………………';
  const post = $('appPost').value.trim() || 'সহকারী শিক্ষক';
  const cs = $('appClassSubject').value.trim();
  const from = $('appFromDate').value, toDate = $('appToDate').value;
  const dates = (from || toDate)
    ? `<p>আমার ছুটির প্রয়োজনীয় সময়: ${fmtDateInput(from)} হতে ${fmtDateInput(toDate)} পর্যন্ত${cs ? '। এই সময়ে ' + esc(cs) + '-এর পাঠদানে বিকল্প ব্যবস্থা রাখার অনুরোধ জানাচ্ছি' : ''}।</p>`
    : (cs ? `<p>এই সময়ে ${esc(cs)}-এর পাঠদানে বিকল্প ব্যবস্থা রাখার অনুরোধ জানাচ্ছি।</p>` : '');
  const reason = $('appReason').value.trim();
  return `<div class="l-head"><strong>${esc(schoolName())}</strong><span>${printSubHTML()}</span></div>
<p>তারিখ: ${fmtDateInput(new Date().toISOString().slice(0, 10))}</p>
<p>বরাবর,<br>${esc(to)}<br>${esc(schoolName())}</p>
<p><strong>বিষয়: ${esc(appSubject)}।</strong></p>
<p>জনাব,</p>
<p>সবিনয় নিবেদন এই যে, আমি ${esc(schoolName())}-এর ${esc(post)} হিসেবে কর্মরত আছি।${reason ? ' ' + esc(reason) : ''}</p>
${dates}
<p>অতএব, আপনার নিকট বিনীত প্রার্থনা — আমার আবেদনটি বিবেচনা করে ছুটি মঞ্জুর করতে আপনার সদয় মর্জি হয়।</p>
<p>বিনীত নিবেদক,</p>
<div class="sig"><p>…………………………<br>${esc(applicant)}<br>${esc(post)}<br>${esc(schoolName())}</p></div>`;
}
function renderLetter() { $('appPreview').innerHTML = letterHTML(); }
const TEMPLATES = {
  cl: { subject: 'নৈমিত্তিক ছুটির আবেদন', to: 'প্রধান শিক্ষক', reason: 'পারিবারিক জরুরি প্রয়োজনে আমাকে নির্ধারিত সময়ের জন্য বিদ্যালয়ে উপস্থিত থাকা সম্ভব হচ্ছে না বিধায় নৈমিত্তিক ছুটির আবেদন করছি।' },
  earned: { subject: 'অর্জিত ছুটির আবেদন', to: 'প্রধান শিক্ষক', reason: 'ব্যক্তিগত প্রয়োজনে আমাকে কিছুদিনের জন্য বিদ্যালয়ের বাইরে অবস্থান করতে হবে বিধায় অর্জিত ছুটির আবেদন করছি।' },
  sick: { subject: 'চিকিৎসা ছুটির আবেদন', to: 'প্রধান শিক্ষক', reason: 'আমি শারীরিক অসুস্থতার কারণে পাঠদানে অসমর্থ বিধায় চিকিৎসা ছুটির আবেদন করছি। প্রয়োজনীয় চিকিৎসা কাগজপত্র সংযুক্ত করা হলো।' },
  general: { subject: 'সাধারণ আবেদন', to: 'প্রধান শিক্ষক', reason: '' },
};
function applyTemplate(key) {
  const t = TEMPLATES[key]; if (!t) return;
  appSubject = t.subject;
  $('appTo').value = t.to; $('appReason').value = t.reason;
  renderLetter();
}

/* ---------- print ---------- */
function routinePrintTableHTML(shiftId, clsKey) {
  const shift = shiftById(shiftId);
  const cols = columnsFor(shift);
  const head = cols.map((c) => `<th>${esc(c.label)}<br><small>${fmtTimeRange(c.start, c.end)}</small></th>`).join('');
  const body = DAYS.map((day, di) => {
    const cells = cols.map((c) => {
      if (c.type !== 'period') return `<td>${esc(c.label)}</td>`;
      const cell = getCell(shiftId, clsKey, di, c.idx);
      return `<td>${cell.s ? `<span class="subj">${esc(cell.s)}</span>` : ''}${cell.t ? `<span class="teach">${esc(cell.t)}</span>` : ''}</td>`;
    }).join('');
    return `<tr><th scope="row">${esc(day)}</th>${cells}</tr>`;
  }).join('');
  return `<table><thead><tr><th>বার \\ পিরিয়ড</th>${head}</tr></thead><tbody>${body}</tbody></table>`;
}
function routinePrintPageHTML(shiftId, clsKey) {
  const shift = shiftById(shiftId);
  const cls = CLASS_DEFS.find((c) => c.key === clsKey);
  return `<div class="p-head"><div class="p-school">${esc(schoolName())}</div><div class="p-sub">${printSubHTML()}</div></div><div class="p-title">সাপ্তাহিক ক্লাস রুটিন</div><p class="p-meta">${esc(shift.label)} · ${esc(cls ? cls.label : '')} · শিক্ষাবর্ষ ${esc(state.school.year || '')}${state.settings.shiftMode === 'double' ? ' · সূত্র: NAPE সাপ্তাহিক ক্লাস রুটিন ২০২৭' : ''}</p>${routinePrintTableHTML(shiftId, clsKey)}<div class="p-foot"><span>শ্রেণি শিক্ষক: ……………………</span><span>প্রধান শিক্ষক: ……………………</span></div>`;
}
function printRoutineSheet() {
  resolveView(); ensureRoutines();
  $('printSheet').innerHTML = routinePrintPageHTML(state.view.shift, state.view.cls);
  window.print();
}
function printAllRoutines() {
  resolveView(); ensureRoutines();
  const pages = [];
  for (const sh of shifts()) for (const c of classesForShift(sh.id)) pages.push(`<div style="page-break-after:always">${routinePrintPageHTML(sh.id, c.key)}</div>`);
  if (!pages.length) { toast('প্রিন্ট করার মতো কোনো রুটিন নেই'); return; }
  $('printSheet').innerHTML = pages.join('');
  window.print();
}
function printLetterSheet() {
  $('printSheet').innerHTML = `<div class="letter-print">${letterHTML()}</div>`;
  window.print();
}

/* ---------- events ---------- */
function bindEvents() {
  document.querySelectorAll('.mainnav button').forEach((b) => b.addEventListener('click', () => showSection(b.dataset.section)));
  document.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => showSection(b.dataset.goto)));

  const schoolMap = { schoolNameInput: 'name', schoolTypeInput: 'type', upazilaInput: 'upazila', districtInput: 'district', headTeacherInput: 'headTeacher', yearInput: 'year' };
  Object.entries(schoolMap).forEach(([id, key]) => {
    $(id).addEventListener('input', () => {
      state.school[key] = $(id).value; save(); renderChrome(); renderRoutine(); renderLetter();
    });
  });

  document.querySelectorAll('input[name="shiftMode"]').forEach((r) => r.addEventListener('change', () => {
    state.settings.shiftMode = r.value; state.view.shift = 'morning';
    ensureRoutines(); save(); renderTabs(); renderRoutine(); renderTeacherList(); renderTeacherRoutine();
  }));
  $('preToggle').addEventListener('change', () => {
    state.settings.includePre = $('preToggle').checked;
    ensureRoutines(); save(); renderTabs(); renderRoutine(); renderTeacherRoutine();
    toast(state.settings.includePre ? 'প্রাক-প্রাথমিক শ্রেণি রুটিনে অন্তর্ভুক্ত করা হয়েছে' : 'প্রাক-প্রাথমিক শ্রেণি রুটিন থেকে বাদ দেওয়া হয়েছে');
  });

  const settingsMap = { periodsInput: 'periods', startInput: 'start', durationInput: 'duration', breakAfterInput: 'breakAfter', breakMinutesInput: 'breakMinutes', afternoonStartInput: 'aftStart', afternoonPeriodsInput: 'aftPeriods', afternoonDurationInput: 'aftDuration' };
  Object.entries(settingsMap).forEach(([id, key]) => {
    $(id).addEventListener('change', () => {
      state.settings[key] = $(id).value; ensureRoutines(); save(); renderRoutine(); renderTeacherRoutine();
    });
  });

  $('shiftTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-shift]'); if (!b) return;
    state.view.shift = b.dataset.shift; save(); renderTabs(); renderRoutine();
  });
  $('classTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cls]'); if (!b) return;
    state.view.cls = b.dataset.cls; save(); renderTabs(); renderRoutine();
  });

  $('routineTableWrap').addEventListener('click', (e) => {
    const td = e.target.closest('td.cell'); if (!td) return;
    openCellEditor(td.dataset.shift, td.dataset.cls, +td.dataset.day, +td.dataset.period);
  });
  $('routineTableWrap').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const td = e.target.closest('td.cell'); if (!td) return;
    e.preventDefault();
    openCellEditor(td.dataset.shift, td.dataset.cls, +td.dataset.day, +td.dataset.period);
  });

  $('genBtn').addEventListener('click', () => {
    state.routine = buildRoutineObject();
    if (state.teachers.length) assignTeachers();
    save(); renderRoutine(); renderTeacherList(); renderTeacherRoutine();
    toast('নতুন রুটিন তৈরি হয়েছে' + (state.teachers.length ? ' — শিক্ষক তালিকা থেকেও নাম বসানো হয়েছে' : ''));
  });
  $('assignBtn').addEventListener('click', () => {
    const n = assignTeachers();
    if (n) { renderRoutine(); renderTeacherList(); renderTeacherRoutine(); toast('রুটিনে শিক্ষকের নাম বসানো হয়েছে'); }
  });
  $('printRoutineBtn').addEventListener('click', printRoutineSheet);
  const printAllRoutinesEl = $('printAllRoutinesBtn');
  if (printAllRoutinesEl) printAllRoutinesEl.addEventListener('click', printAllRoutines);

  $('backupBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'routine-backup.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('ব্যাকআপ ফাইল ডাউনলোড হয়েছে');
  });

  let resetArmed = false, resetTimer = null;
  $('resetBtn').addEventListener('click', () => {
    const btn = $('resetBtn');
    if (!resetArmed) {
      resetArmed = true; btn.textContent = '⚠ নিশ্চিত করতে আবার ক্লিক করুন';
      resetTimer = setTimeout(() => { resetArmed = false; btn.textContent = 'সব মুছে ফেলুন'; }, 4000);
      return;
    }
    clearTimeout(resetTimer); resetArmed = false; btn.textContent = 'সব মুছে ফেলুন';
    const d = defaultState();
    state.school = d.school; state.settings = d.settings; state.teachers = []; state.routine = buildRoutineObject(); state.view = d.view;
    localStorage.removeItem(LS_KEY); save();
    syncSettingsInputs(); renderChrome(); renderTabs(); renderRoutine(); renderTeacherList(); renderTeacherRoutine(); renderLetter();
    toast('সব তথ্য মুছে ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে');
  });

  $('teacherAddBtn').addEventListener('click', addTeacher);
  $('teacherName').addEventListener('keydown', (e) => { if (e.key === 'Enter') addTeacher(); });
  $('teacherListBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del-teacher]'); if (!b) return;
    state.teachers = state.teachers.filter((t) => String(t.id) !== b.dataset.delTeacher);
    save(); renderTeacherList(); renderTeacherRoutine(); toast('শিক্ষক তালিকা থেকে মুছে দেওয়া হয়েছে');
  });
  $('teacherRoutineSelect').addEventListener('change', renderTeacherRoutine);

  const resultSearchEl = $('resultSearch');
  if (resultSearchEl) resultSearchEl.addEventListener('input', renderResults);
  ['resultClassFilter', 'resultSort'].forEach((id) => { const el = $(id); if (el) el.addEventListener('change', renderResults); });
  const resultListEl = $('resultList');
  if (resultListEl) resultListEl.addEventListener('click', (e) => {
    const db = e.target.closest('[data-download-card]');
    if (db) {
      const dparts = String(db.dataset.downloadCard).split('|');
      const dst = ALL_STUDENTS.find((s) => s.cls === dparts[0] && s.roll === dparts[1]);
      if (dst) downloadResultCards([dst], 'result-card-class' + dst.cls + '-roll' + String(dst.roll).padStart(2, '0') + '.docx');
      return;
    }
    const pdfBtn = e.target.closest('[data-download-pdf]');
    if (pdfBtn) {
      const pparts = String(pdfBtn.dataset.downloadPdf).split('|');
      const pst = ALL_STUDENTS.find((s) => s.cls === pparts[0] && s.roll === pparts[1]);
      if (pst) downloadResultSheetPDF(pst);
      return;
    }
    const pb = e.target.closest('[data-print-result]');
    if (pb) {
      const parts = String(pb.dataset.printResult).split('|');
      const st = ALL_STUDENTS.find((s) => s.cls === parts[0] && s.roll === parts[1]);
      if (st) printResult(st);
      return;
    }
    const hb = e.target.closest('[data-student]');
    if (hb) {
      selectedStudentId = selectedStudentId === hb.dataset.student ? '' : hb.dataset.student;
      renderResults();
    }
  });

  $('cellSaveBtn').addEventListener('click', saveCellEditor);
  $('cellCancelBtn').addEventListener('click', closeCellEditor);
  $('cellClearBtn').addEventListener('click', () => {
    if (!editing) return;
    setCell(editing.shiftId, editing.clsKey, editing.dayIdx, editing.periodIdx, { s: '', t: '' });
    save(); renderRoutine(); renderTeacherList(); renderTeacherRoutine();
    closeCellEditor(); toast('ঘর খালি করা হয়েছে');
  });

  ['lessonSearch'].forEach((id) => $(id).addEventListener('input', renderLessons));
  ['lessonClassFilter', 'lessonSubjectFilter'].forEach((id) => $(id).addEventListener('change', renderLessons));
  const lessonGridEl = $('lessonGrid');
  if (lessonGridEl) lessonGridEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-print-lesson]');
    if (b) printLesson(parseInt(b.dataset.printLesson, 10));
  });
  const printAllEl = $('printAllLessonsBtn');
  if (printAllEl) printAllEl.addEventListener('click', printAllLessons);
  $('noticeSearch').addEventListener('input', renderNotices);
  $('noticeCatFilter').addEventListener('change', renderNotices);

  ['appTo', 'appApplicant', 'appPost', 'appClassSubject', 'appFromDate', 'appToDate', 'appReason'].forEach((id) => {
    $(id).addEventListener('input', renderLetter);
    $(id).addEventListener('change', renderLetter);
  });
  document.querySelectorAll('[data-template]').forEach((b) => b.addEventListener('click', () => applyTemplate(b.dataset.template)));
  $('appPrintBtn').addEventListener('click', printLetterSheet);
  const dlAllEl = $('downloadAllCardsBtn');
  if (dlAllEl) dlAllEl.addEventListener('click', () => {
    const list = filterStudents();
    const cf = ($('resultClassFilter') || {}).value || 'all';
    downloadResultCards(list, cf === 'all' ? 'result-cards-all.docx' : 'result-cards-class' + cf + '.docx');
  });
  const treePrintEl = $('treePrintBtn');
  if (treePrintEl) treePrintEl.addEventListener('click', printTrees);
}

/* ---------- live Bengali clock ---------- */
const BN_WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const BN_GREG_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const BN_CAL_MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
function isGregorianLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
function banglaDate(date) {
  const gy = date.getFullYear();
  let by, start;
  if (date.getMonth() > 3 || (date.getMonth() === 3 && date.getDate() >= 14)) {
    by = gy - 593; start = new Date(gy, 3, 14);
  } else {
    by = gy - 594; start = new Date(gy - 1, 3, 14);
  }
  const lengths = [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, isGregorianLeap(by + 594) ? 31 : 30, 30];
  let rem = Math.floor((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
  for (let i = 0; i < 12; i++) {
    if (rem < lengths[i]) return { day: rem + 1, month: BN_CAL_MONTHS[i], year: by };
    rem -= lengths[i];
  }
  return { day: 1, month: BN_CAL_MONTHS[0], year: by + 1 };
}
function formatBengaliClock(date) {
  let h = date.getHours();
  const ampm = h < 12 ? 'পূর্বাহ্ন' : 'অপরাহ্ন';
  let h12 = h % 12; if (h12 === 0) h12 = 12;
  const time = bn(String(h12).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0') + ':' + String(date.getSeconds()).padStart(2, '0')) + ' ' + ampm;
  const bd = banglaDate(date);
  const dateLine = BN_WEEKDAYS[date.getDay()] + ', ' + bn(String(date.getDate())) + ' ' + BN_GREG_MONTHS[date.getMonth()] + ' ' + bn(String(date.getFullYear())) + ' | ' + bn(String(bd.day)) + ' ' + bd.month + ' ' + bn(String(bd.year)) + ' বঙ্গাব্দ';
  return { time, dateLine };
}
function updateClock() {
  const tEl = $('clockTime'), dEl = $('clockDate');
  if (!tEl || !dEl) return;
  const f = formatBengaliClock(new Date());
  tEl.textContent = f.time;
  dEl.textContent = f.dateLine;
}

/* ---------- init ---------- */
function syncSettingsInputs() {
  const s = state.settings, sch = state.school;
  $('schoolNameInput').value = sch.name || '';
  $('schoolTypeInput').value = sch.type || '';
  $('upazilaInput').value = sch.upazila || '';
  $('districtInput').value = sch.district || '';
  $('headTeacherInput').value = sch.headTeacher || '';
  $('yearInput').value = sch.year || '';
  $('preToggle').checked = !!s.includePre;
  document.querySelectorAll('input[name="shiftMode"]').forEach((r) => { r.checked = r.value === s.shiftMode; });
  $('periodsInput').value = s.periods; $('startInput').value = s.start; $('durationInput').value = s.duration;
  $('breakAfterInput').value = s.breakAfter; $('breakMinutesInput').value = s.breakMinutes;
  $('afternoonStartInput').value = s.aftStart; $('afternoonPeriodsInput').value = s.aftPeriods; $('afternoonDurationInput').value = s.aftDuration;
}
function init() {
  load();
  $('subjectList').innerHTML = ALL_SUBJECTS.map((s) => `<option value="${esc(s)}">`).join('');
  ensureRoutines();
  if (state.teachers.length && !Object.values(state.routine).some((sh) => Object.values(sh).flat(2).some((c) => c && c.t))) {
    assignTeachers();
  }
  syncSettingsInputs();
  fillFilter('lessonClassFilter', [...new Set(LESSONS.map((l) => l.clsLabel))], 'সব শ্রেণি');
  fillFilter('lessonSubjectFilter', [...new Set(LESSONS.map((l) => l.subject))], 'সব বিষয়');
  fillFilter('noticeCatFilter', [...new Set(NOTICES.map((n) => n.cat))], 'সব বিভাগ');
  const rcEl = $('resultClassFilter');
  if (rcEl) rcEl.innerHTML = '<option value="all">সব শ্রেণি</option>' + CLASS_DEFS.filter((c) => ALL_STUDENTS.some((s) => s.cls === c.key)).map((c) => `<option value="${c.key}">${esc(c.label)}</option>`).join('');
  bindEvents();
  renderChrome(); renderTabs(); renderRoutine();
  renderTeacherList(); renderTeacherRoutine();
  renderLessons(); renderNotices(); renderHomePreviews(); renderResults(); renderTrees();
  applyTemplate('cl');
  updateClock();
  setInterval(updateClock, 1000);
  save();

  /* page-load reveal animation */
  const revealTargets = document.querySelectorAll('.hero > *, .mainnav button, .tool-card, .stats > div, .section-title, .info-card, .mini-item, .mini-btn, .btn.primary');
  revealTargets.forEach((el,i) => {
    el.classList.add('reveal');
    el.style.animationDelay = Math.min(i * 0.05, 0.6) + 's';
  });
}
document.addEventListener('DOMContentLoaded', init);
