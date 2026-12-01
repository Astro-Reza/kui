import type { User } from "@kui/core/people";
import { admin, volunteer } from "./builders";
import { at } from "./clock";

export const users: User[] = [
  admin("admin-reza", "Reza Pratama", "staff"),
  admin("admin-sari", "Sari Wulandari", "ketua_tim"),
  admin("admin-dono", "Dono Hartono", "staff"),
  admin("admin-mira", "Mira Kusuma", "ketua_hospitality"),
  volunteer(1, "Ayu Lestari", "media_design", "ketua_media_design"),
  volunteer(2, "Bima Saputra", "administration", "ketua_administration"),
  volunteer(3, "Citra Maharani", "media_design"),
  volunteer(4, "Dimas Ramadhan", "administration", "sekretaris"),
  volunteer(5, "Eka Putri", "media_design", "ketua_hospitality"),
  volunteer(6, "Fajar Nugroho", "administration"),
  volunteer(7, "Gita Anjani", "media_design"),
  volunteer(8, "Hadi Wibowo", "administration"),
  volunteer(9, "Intan Permata", "media_design"),
  volunteer(10, "Joko Santoso", "administration", "member", at(-40)),
  volunteer(11, "Kirana Dewi", "media_design"),
  volunteer(12, "Lutfi Hakim", "administration"),
  volunteer(13, "Maya Sari", "media_design"),
  volunteer(14, "Naufal Rizky", "administration"),
  volunteer(15, "Olivia Tan", "media_design"),
  volunteer(16, "Putra Wijaya", "administration"),
  volunteer(17, "Qori Aulia", "media_design"),
  volunteer(18, "Raka Pratama", "administration"),
  volunteer(19, "Salsa Bilqis", "media_design"),
  volunteer(20, "Tegar Maulana", "administration"),
  volunteer(21, "Ulya Nabila", "media_design"),
  volunteer(22, "Vino Aditya", "administration"),
  volunteer(23, "Wulan Cahya", "media_design", "member", at(-25)),
  volunteer(24, "Yoga Firmansyah", "administration"),
];
