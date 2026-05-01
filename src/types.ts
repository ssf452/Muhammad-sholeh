export interface Member {
  id: string;
  name: string;
  nim: string;
  role: string;
  photoUrl?: string;
  whatsapp: string;
  origin: string;
  instagram: string;
  jacketSize: string;
  khidmahDuty?: string; // Tugas khidmah di pondok
  status: 'active' | 'inactive';
  joinedAt: any;
  seatNumber?: string; // Untuk fitur tata letak wisuda
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId?: string; // ID Anggota yang ditugaskan
  assigneeName?: string;
  deadline: any;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'ongoing' | 'completed';
  createdAt: any;
}

export interface Finance {
  id: string;
  memberId?: string; // Optional for general expenses
  memberName?: string; // Denormalized for display
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: any;
  verified: boolean;
  receiptUrl?: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: any;
  images: string[];
}
