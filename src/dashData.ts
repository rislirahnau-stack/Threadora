// Demo data for the sales dashboard. Every number on the Overview is derived
// from these lists, so the KPIs, pipeline, stock table and payments always agree.

export type Stage = 'enquiry' | 'confirmed' | 'packing' | 'dispatched' | 'delivered'
export type Order = {
  id: string; shop: string; town: string; stage: Stage
  pcs?: number; amount?: number; note: string; dispatch?: 'bus' | 'courier'
}

export const STAGES: { id: Stage; dot: string }[] = [
  { id: 'enquiry', dot: '#98a2b3' },
  { id: 'confirmed', dot: '#1f7a4d' },
  { id: 'packing', dot: '#de8a19' },
  { id: 'dispatched', dot: '#2459a8' },
  { id: 'delivered', dot: '#14402f' },
]
export const OPEN_STAGES: Stage[] = ['enquiry', 'confirmed', 'packing', 'dispatched']

const o = (id: number, shop: string, town: string, stage: Stage, note: string, pcs?: number, amount?: number, dispatch?: 'bus' | 'courier'): Order =>
  ({ id: `TH-${id}`, shop, town, stage, note, pcs, amount, dispatch })

export const ORDERS: Order[] = [
  o(1071, 'Fathima Fashions', 'Tirur', 'enquiry', '3 dresses asked'),
  o(1070, 'Star Kurtis', 'Manjeri', 'enquiry', 'Price asked'),
  o(1069, 'Zainab Collections', 'Kondotty', 'enquiry', 'Wants the gown catalogue'),
  o(1068, 'Malabar Trends', 'Perinthalmanna', 'enquiry', 'Asked for 50 pcs sample'),
  o(1067, 'Amina Boutique', 'Valanchery', 'enquiry', 'Size chart asked'),
  o(1066, 'Rahma Textiles', 'Tanur', 'enquiry', 'Asked about cash on delivery'),
  o(1065, 'Lakshmi Textiles', 'Kottakkal', 'confirmed', 'Waiting for washing batch K-204', 180, 126000),
  o(1064, 'Anu Garments', 'Tirur', 'confirmed', 'Waiting for washing batch K-204', 120, 84000),
  o(1063, 'Hilal Fashions', 'Malappuram', 'confirmed', 'Packed, label printed', 90, 58500, 'courier'),
  o(1062, 'Pearl Kurtis', 'Manjeri', 'confirmed', 'Packing tomorrow', 60, 39000),
  o(1061, 'Classic Wear', 'Edappal', 'confirmed', 'Packing tomorrow', 75, 48750),
  o(1060, 'Noor Boutique', 'Kottakkal', 'packing', 'Handover at Kottakkal bus stand', 100, 68000, 'bus'),
  o(1059, 'Rose Fabrics', 'Tirur', 'packing', 'Label printed', 140, 92000, 'courier'),
  o(1058, 'Sahara Garments', 'Ponnani', 'packing', 'Label printed', 80, 52000, 'courier'),
  o(1057, 'Kerala Collections', 'Nilambur', 'packing', 'Handover at Kottakkal bus stand', 50, 32500, 'bus'),
  o(1056, 'Metro Wear', 'Perinthalmanna', 'dispatched', 'Bus, reaches today', 100, 65000),
  o(1055, 'Kavva Textiles', 'Tirur', 'dispatched', 'Courier out', 70, 45500),
  o(1054, 'Bismi Fashions', 'Malappuram', 'dispatched', 'Courier in transit', 40, 26000),
  o(1053, 'Sana Collections', 'Kottakkal', 'delivered', 'Paid in full', 120, 78000),
  o(1052, 'Green Hanger', 'Manjeri', 'delivered', '₹32K due', 90, 58500),
  o(1051, 'Al Ameen Garments', 'Malappuram', 'delivered', 'Paid in full', 200, 130000),
  o(1050, 'Safa Textiles', 'Tirur', 'delivered', 'Paid in full', 60, 39000),
  o(1049, 'Jasmine Boutique', 'Kondotty', 'delivered', 'Paid in full', 45, 29250),
  o(1048, 'Royal Kurtis', 'Manjeri', 'delivered', 'Paid in full', 80, 52000),
  o(1047, 'Thanal Fabrics', 'Ponnani', 'delivered', 'Paid in full', 55, 35750),
  o(1046, 'Mumtaz Collections', 'Valanchery', 'delivered', 'Paid in full', 100, 65000),
  o(1045, 'Safeena Fashions', 'Tanur', 'delivered', 'Paid in full', 35, 22750),
]

export type Payment = { shop: string; amount: number; days: number } // days < 0 = overdue
export const PAYMENTS: Payment[] = [
  { shop: 'Lakshmi Textiles', amount: 84000, days: -2 },
  { shop: 'Noor Boutique', amount: 29500, days: -5 },
  { shop: 'Anu Garments', amount: 62500, days: 3 },
  { shop: 'Green Hanger', amount: 32000, days: 6 },
  { shop: 'Star Kurtis', amount: 18000, days: 9 },
  { shop: 'Rose Fabrics', amount: 20000, days: 12 },
]

export type Product = { name: string; colour: string; hex: string; cat: string; inStock: number; reserved: number; min: number }
const p = (cat: string, name: string, colour: string, hex: string, inStock: number, reserved: number, min: number): Product =>
  ({ cat, name, colour, hex, inStock, reserved, min })

export const PRODUCTS: Product[] = [
  p('kurtis', 'Cotton straight kurti', 'Mustard', '#d98b1c', 420, 180, 60),
  p('kurtis', 'Printed A-line kurti', 'Navy', '#2f4f8f', 96, 80, 40),
  p('kurtis', 'Floral cotton kurti', 'Purple', '#6b4597', 310, 90, 60),
  p('kurtis', 'Rayon kurti', 'Maroon', '#7a2333', 150, 110, 40),
  p('gowns', 'Evening gown', 'Wine', '#8a3442', 60, 24, 30),
  p('gowns', 'Net gown', 'Peach', '#e8a383', 40, 32, 20),
  p('gowns', 'Party gown', 'Black', '#2b2b2b', 85, 20, 25),
  p('western', 'Co-ord set', 'Olive', '#6f7a3a', 120, 40, 30),
  p('western', 'Wrap dress', 'Black', '#2b2b2b', 45, 30, 20),
  p('ethnic', 'Chudidar set', 'Bottle green', '#1f5c40', 160, 60, 40),
  p('ethnic', 'Anarkali', 'Mustard', '#d98b1c', 70, 48, 30),
  p('kids', 'Frock', 'Pink floral', '#e58fb0', 200, 60, 40),
  p('kids', 'Kurta set', 'Cream', '#e9dcc0', 55, 30, 20),
  p('night', 'Cotton nighty', 'Blue print', '#4a78b8', 300, 90, 60),
  p('night', 'Feeding nighty', 'Lilac', '#b39ad6', 48, 36, 20),
]

export type StockStatus = 'low' | 'watch' | 'healthy'
export const available = (x: Product) => x.inStock - x.reserved
export const stockStatus = (x: Product): StockStatus =>
  available(x) < x.min ? 'low' : available(x) < x.min * 2 ? 'watch' : 'healthy'

// Pieces confirmed vs dispatched, Monday to Saturday
export const WEEK = [
  { d: 'Mon', c: 120, s: 70 },
  { d: 'Tue', c: 210, s: 120 },
  { d: 'Wed', c: 160, s: 200 },
  { d: 'Thu', c: 280, s: 150 },
  { d: 'Fri', c: 240, s: 240 },
  { d: 'Sat', c: 100, s: 100 },
]

export const TODAY = [
  { id: 't1', time: '10:30', t: 'Call Lakshmi Textiles', d: '₹84,000 overdue' },
  { id: 't2', time: '12:00', t: 'Reply to Fathima Fashions', d: 'Asked about 3 dresses' },
  { id: 't3', time: '4 PM', t: 'Bus handover', d: '2 shops, 150 pcs' },
  { id: 't4', time: 'Thu', t: 'Washing batch K-204', d: 'Reaches Ludhiana, 6 hours late' },
]

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const lakh = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : `₹${Math.round(n / 1000)}K`)
