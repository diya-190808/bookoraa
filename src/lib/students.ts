// FICTIONAL DEMO DATA ONLY.
// These are made-up students for the kiosk demo. They are not real VIT students,
// and these registration numbers and passwords are not real credentials.

export type PastLoan = { book_id: string; issued: string; returned: string };
export type CurrentLoan = { book_id: string; issued: string; due: string };

export type Student = {
  reg: string;
  password: string;
  name: string;
  favLanguage: string;
  interests: string[]; // genres from the catalogue
  history: PastLoan[];
  current: CurrentLoan[];
};

export const STUDENTS: Student[] = [
  {
    reg: "DEMO-1001",
    password: "demo123",
    name: "Aarav",
    favLanguage: "English",
    interests: ["Adventure", "Fantasy", "Mystery & thriller"],
    history: [
      { book_id: "BK0138", issued: "4 Oct 2026", returned: "18 Oct 2026" },
      { book_id: "BK0145", issued: "2 Nov 2026", returned: "15 Nov 2026" },
      { book_id: "BK0151", issued: "20 Nov 2026", returned: "3 Dec 2026" },
    ],
    current: [{ book_id: "BK0146", issued: "10 Dec 2026", due: "24 Dec 2026" }],
  },
  {
    reg: "DEMO-1002",
    password: "demo123",
    name: "Meena",
    favLanguage: "Tamil",
    interests: ["Historical fiction", "Poetry & classics", "Literary fiction"],
    history: [
      { book_id: "BK0001", issued: "1 Oct 2026", returned: "20 Oct 2026" },
      { book_id: "BK0006", issued: "25 Oct 2026", returned: "6 Nov 2026" },
      { book_id: "BK0010", issued: "12 Nov 2026", returned: "28 Nov 2026" },
    ],
    current: [{ book_id: "BK0002", issued: "8 Dec 2026", due: "22 Dec 2026" }],
  },
  {
    reg: "DEMO-1003",
    password: "demo123",
    name: "Rohan",
    favLanguage: "Hindi",
    interests: ["Science fiction", "Science", "Fantasy"],
    history: [
      { book_id: "BK0142", issued: "6 Oct 2026", returned: "22 Oct 2026" },
      { book_id: "BK0114", issued: "30 Oct 2026", returned: "14 Nov 2026" },
      { book_id: "BK0061", issued: "18 Nov 2026", returned: "2 Dec 2026" },
    ],
    current: [{ book_id: "BK0115", issued: "12 Dec 2026", due: "26 Dec 2026" }],
  },
];
