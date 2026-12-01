import { hashString } from '../../utils/hash'

export interface CatalogItem {
  title: string
  brand: string
  category: string
  imageSlug: string
  basePriceCents: number
  listPriceCents: number
  rating: number
  reviewCount: number
}

export interface DemoCatalogItem extends CatalogItem {
  asin: string
}

const DEFINITIONS: CatalogItem[] = [
  // Tarjetas gráficas
  { title: 'ASUS TUF Gaming GeForce RTX 4070 Ti Super 16GB GDDR6X', brand: 'ASUS', category: 'Tarjetas gráficas', imageSlug: 'asus-rtx-4070-ti-super', basePriceCents: 79999, listPriceCents: 84999, rating: 4.6, reviewCount: 1876 },
  { title: 'MSI GeForce RTX 4060 Gaming X 8G Graphics Card', brand: 'MSI', category: 'Tarjetas gráficas', imageSlug: 'msi-rtx-4060-gaming-x', basePriceCents: 29999, listPriceCents: 32999, rating: 4.5, reviewCount: 3412 },
  { title: 'Gigabyte Radeon RX 7800 XT Gaming OC 16G', brand: 'Gigabyte', category: 'Tarjetas gráficas', imageSlug: 'gigabyte-rx-7800-xt', basePriceCents: 49999, listPriceCents: 52999, rating: 4.6, reviewCount: 2104 },
  { title: 'MSI GeForce RTX 4090 Gaming X Trio 24G', brand: 'MSI', category: 'Tarjetas gráficas', imageSlug: 'msi-rtx-4090-gaming-x-trio', basePriceCents: 159999, listPriceCents: 169999, rating: 4.7, reviewCount: 2104 },
  { title: 'ASUS ProArt GeForce RTX 4080 Super 16GB OC Edition', brand: 'ASUS', category: 'Tarjetas gráficas', imageSlug: 'asus-rtx-4080-super-proart', basePriceCents: 109999, listPriceCents: 119999, rating: 4.6, reviewCount: 876 },
  { title: 'Gigabyte GeForce RTX 4070 Super Windforce OC 12G', brand: 'Gigabyte', category: 'Tarjetas gráficas', imageSlug: 'gigabyte-rtx-4070-super-windforce', basePriceCents: 59999, listPriceCents: 64999, rating: 4.6, reviewCount: 1932 },
  { title: 'ASUS Dual GeForce RTX 4060 Ti OC 8GB GDDR6', brand: 'ASUS', category: 'Tarjetas gráficas', imageSlug: 'asus-rtx-4060-ti-dual-oc', basePriceCents: 38999, listPriceCents: 41999, rating: 4.5, reviewCount: 2765 },
  { title: 'Sapphire Nitro+ Radeon RX 7900 XTX 24GB Vapor-X', brand: 'Sapphire', category: 'Tarjetas gráficas', imageSlug: 'sapphire-rx-7900-xtx-nitro', basePriceCents: 109999, listPriceCents: 119999, rating: 4.7, reviewCount: 1450 },
  { title: 'XFX Speedster MERC 310 Radeon RX 7900 XT 20GB', brand: 'XFX', category: 'Tarjetas gráficas', imageSlug: 'xfx-rx-7900-xt-merc', basePriceCents: 74999, listPriceCents: 84999, rating: 4.6, reviewCount: 987 },
  { title: 'Sapphire Pulse Radeon RX 7700 XT 12GB Gaming', brand: 'Sapphire', category: 'Tarjetas gráficas', imageSlug: 'sapphire-rx-7700-xt-pulse', basePriceCents: 42999, listPriceCents: 45999, rating: 4.5, reviewCount: 1120 },
  { title: 'ASRock Steel Legend Radeon RX 7600 8GB OC', brand: 'ASRock', category: 'Tarjetas gráficas', imageSlug: 'asrock-rx-7600-steel-legend', basePriceCents: 26999, listPriceCents: 28999, rating: 4.4, reviewCount: 1654 },
  { title: 'Intel Arc A770 Limited Edition 16GB GDDR6', brand: 'Intel', category: 'Tarjetas gráficas', imageSlug: 'intel-arc-a770-limited', basePriceCents: 27999, listPriceCents: 32999, rating: 4.3, reviewCount: 2345 },

  // Procesadores
  { title: 'AMD Ryzen 7 7800X3D 8-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-7-7800x3d', basePriceCents: 39999, listPriceCents: 44999, rating: 4.8, reviewCount: 12456 },
  { title: 'Intel Core i5-14600K Desktop Processor', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i5-14600k', basePriceCents: 28999, listPriceCents: 31999, rating: 4.7, reviewCount: 4321 },
  { title: 'AMD Ryzen 5 7600 6-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-5-7600', basePriceCents: 19999, listPriceCents: 22999, rating: 4.7, reviewCount: 2654 },
  { title: 'AMD Ryzen 9 7950X3D 16-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-9-7950x3d', basePriceCents: 69999, listPriceCents: 74999, rating: 4.8, reviewCount: 3421 },
  { title: 'AMD Ryzen 9 7900X 12-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-9-7900x', basePriceCents: 39999, listPriceCents: 44999, rating: 4.7, reviewCount: 5120 },
  { title: 'AMD Ryzen 7 7700X 8-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-7-7700x', basePriceCents: 29999, listPriceCents: 34999, rating: 4.7, reviewCount: 6832 },
  { title: 'AMD Ryzen 5 7600X 6-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-5-7600x', basePriceCents: 21999, listPriceCents: 24999, rating: 4.7, reviewCount: 7120 },
  { title: 'AMD Ryzen 5 5600 6-Core 12-Thread Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-5-5600', basePriceCents: 12999, listPriceCents: 14999, rating: 4.7, reviewCount: 15234 },
  { title: 'Intel Core i9-14900K Desktop Processor', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i9-14900k', basePriceCents: 57999, listPriceCents: 62999, rating: 4.7, reviewCount: 2987 },
  { title: 'Intel Core i7-14700K Desktop Processor', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i7-14700k', basePriceCents: 39999, listPriceCents: 44999, rating: 4.8, reviewCount: 3876 },
  { title: 'Intel Core i5-13400F Desktop Processor', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i5-13400f', basePriceCents: 17999, listPriceCents: 19999, rating: 4.6, reviewCount: 7654 },
  { title: 'Intel Core i3-12100F Desktop Processor', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i3-12100f', basePriceCents: 8999, listPriceCents: 10999, rating: 4.5, reviewCount: 5432 },

  // Memoria RAM
  { title: 'Corsair Vengeance DDR5 32GB (2x16GB) 6000MHz CL36', brand: 'Corsair', category: 'Memoria RAM', imageSlug: 'corsair-vengeance-ddr5-32gb', basePriceCents: 9499, listPriceCents: 11999, rating: 4.7, reviewCount: 8934 },
  { title: 'G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6400', brand: 'G.Skill', category: 'Memoria RAM', imageSlug: 'gskill-trident-z5-rgb-32gb', basePriceCents: 11499, listPriceCents: 13499, rating: 4.6, reviewCount: 3245 },
  { title: 'Kingston Fury Beast 16GB DDR5 6000MHz', brand: 'Kingston', category: 'Memoria RAM', imageSlug: 'kingston-fury-beast-16gb', basePriceCents: 4799, listPriceCents: 5999, rating: 4.6, reviewCount: 5412 },
  { title: 'Corsair Vengeance DDR5 64GB (2x32GB) 5600MHz', brand: 'Corsair', category: 'Memoria RAM', imageSlug: 'corsair-vengeance-ddr5-64gb', basePriceCents: 18999, listPriceCents: 22999, rating: 4.6, reviewCount: 3214 },
  { title: 'G.Skill Ripjaws S5 32GB (2x16GB) DDR5 6000', brand: 'G.Skill', category: 'Memoria RAM', imageSlug: 'gskill-ripjaws-s5-32gb', basePriceCents: 8999, listPriceCents: 10999, rating: 4.6, reviewCount: 2891 },
  { title: 'Kingston Fury Renegade 32GB (2x16GB) DDR5 6400', brand: 'Kingston', category: 'Memoria RAM', imageSlug: 'kingston-fury-renegade-32gb', basePriceCents: 12499, listPriceCents: 14999, rating: 4.7, reviewCount: 1876 },
  { title: 'Crucial Pro DDR5 32GB (2x16GB) 5600MHz', brand: 'Crucial', category: 'Memoria RAM', imageSlug: 'crucial-pro-ddr5-32gb', basePriceCents: 8499, listPriceCents: 9999, rating: 4.6, reviewCount: 4120 },
  { title: 'TeamGroup T-Force Vulcan DDR5 32GB 6000MHz', brand: 'TeamGroup', category: 'Memoria RAM', imageSlug: 'teamgroup-tforce-vulcan-32gb', basePriceCents: 7999, listPriceCents: 9499, rating: 4.5, reviewCount: 3654 },
  { title: 'Corsair Vengeance LPX DDR4 32GB (2x16GB) 3600MHz', brand: 'Corsair', category: 'Memoria RAM', imageSlug: 'corsair-vengeance-ddr4-32gb', basePriceCents: 6999, listPriceCents: 8499, rating: 4.7, reviewCount: 18765 },
  { title: 'Patriot Viper Steel DDR4 16GB (2x8GB) 3200MHz', brand: 'Patriot', category: 'Memoria RAM', imageSlug: 'patriot-viper-steel-16gb', basePriceCents: 3999, listPriceCents: 4999, rating: 4.6, reviewCount: 7654 },

  // Almacenamiento
  { title: 'Samsung 990 PRO 2TB NVMe M.2 SSD', brand: 'Samsung', category: 'Almacenamiento', imageSlug: 'samsung-990-pro-2tb', basePriceCents: 16999, listPriceCents: 24999, rating: 4.8, reviewCount: 15023 },
  { title: 'WD_BLACK SN850X 1TB NVMe M.2 Gaming SSD', brand: 'Western Digital', category: 'Almacenamiento', imageSlug: 'wd-black-sn850x-1tb', basePriceCents: 9499, listPriceCents: 12999, rating: 4.7, reviewCount: 21876 },
  { title: 'Samsung 980 PRO SSD 1TB NVMe', brand: 'Samsung', category: 'Almacenamiento', imageSlug: 'samsung-980-pro', basePriceCents: 8999, listPriceCents: 14999, rating: 4.8, reviewCount: 91234 },
  { title: 'Samsung 990 PRO 4TB NVMe M.2 SSD with Heatsink', brand: 'Samsung', category: 'Almacenamiento', imageSlug: 'samsung-990-pro-4tb', basePriceCents: 29999, listPriceCents: 34999, rating: 4.8, reviewCount: 8765 },
  { title: 'Crucial T700 2TB Gen5 NVMe M.2 SSD', brand: 'Crucial', category: 'Almacenamiento', imageSlug: 'crucial-t700-2tb', basePriceCents: 24999, listPriceCents: 29999, rating: 4.6, reviewCount: 1234 },
  { title: 'WD_BLACK SN850X 2TB NVMe M.2 Gaming SSD', brand: 'Western Digital', category: 'Almacenamiento', imageSlug: 'wd-black-sn850x-2tb', basePriceCents: 15999, listPriceCents: 19999, rating: 4.7, reviewCount: 9876 },
  { title: 'Seagate FireCuda 530 2TB NVMe M.2 SSD', brand: 'Seagate', category: 'Almacenamiento', imageSlug: 'seagate-firecuda-530-2tb', basePriceCents: 18999, listPriceCents: 22999, rating: 4.6, reviewCount: 2345 },
  { title: 'Samsung 870 EVO 1TB SATA III SSD', brand: 'Samsung', category: 'Almacenamiento', imageSlug: 'samsung-870-evo-1tb', basePriceCents: 8999, listPriceCents: 10999, rating: 4.8, reviewCount: 45678 },
  { title: 'Crucial MX500 1TB SATA III SSD', brand: 'Crucial', category: 'Almacenamiento', imageSlug: 'crucial-mx500-1tb', basePriceCents: 7499, listPriceCents: 8999, rating: 4.7, reviewCount: 34567 },
  { title: 'WD Blue SN580 1TB NVMe M.2 SSD', brand: 'Western Digital', category: 'Almacenamiento', imageSlug: 'wd-blue-sn580-1tb', basePriceCents: 6999, listPriceCents: 8499, rating: 4.6, reviewCount: 5678 },
  { title: 'Sabrent Rocket 4 Plus 2TB NVMe M.2 SSD', brand: 'Sabrent', category: 'Almacenamiento', imageSlug: 'sabrent-rocket-4-plus-2tb', basePriceCents: 17999, listPriceCents: 21999, rating: 4.5, reviewCount: 3456 },
  { title: 'Kingston NV2 1TB NVMe M.2 SSD', brand: 'Kingston', category: 'Almacenamiento', imageSlug: 'kingston-nv2-1tb', basePriceCents: 5999, listPriceCents: 7499, rating: 4.5, reviewCount: 12345 },

  // Placas base
  { title: 'ASUS TUF Gaming B650-PLUS WIFI AM5 Motherboard', brand: 'ASUS', category: 'Placas base', imageSlug: 'asus-tuf-b650-plus-wifi', basePriceCents: 16999, listPriceCents: 19999, rating: 4.5, reviewCount: 2187 },
  { title: 'MSI MAG B650 Tomahawk WIFI AM5 Motherboard', brand: 'MSI', category: 'Placas base', imageSlug: 'msi-mag-b650-tomahawk', basePriceCents: 18999, listPriceCents: 21999, rating: 4.6, reviewCount: 3345 },
  { title: 'Gigabyte B760M DS3H DDR4 LGA 1700 Motherboard', brand: 'Gigabyte', category: 'Placas base', imageSlug: 'gigabyte-b760m-ds3h', basePriceCents: 11999, listPriceCents: 13999, rating: 4.4, reviewCount: 1876 },
  { title: 'ASUS ROG Strix X670E-E Gaming WiFi Motherboard', brand: 'ASUS', category: 'Placas base', imageSlug: 'asus-rog-strix-x670e-e', basePriceCents: 42999, listPriceCents: 47999, rating: 4.7, reviewCount: 1234 },
  { title: 'MSI MPG X670E Carbon WiFi Motherboard', brand: 'MSI', category: 'Placas base', imageSlug: 'msi-mpg-x670e-carbon', basePriceCents: 44999, listPriceCents: 49999, rating: 4.6, reviewCount: 876 },
  { title: 'Gigabyte X670 Aorus Elite AX AM5 Motherboard', brand: 'Gigabyte', category: 'Placas base', imageSlug: 'gigabyte-x670-aorus-elite', basePriceCents: 27999, listPriceCents: 31999, rating: 4.5, reviewCount: 1543 },
  { title: 'ASUS Prime B760M-A WiFi LGA 1700 Motherboard', brand: 'ASUS', category: 'Placas base', imageSlug: 'asus-prime-b760m-a', basePriceCents: 14999, listPriceCents: 16999, rating: 4.4, reviewCount: 2345 },
  { title: 'MSI PRO B760M-A WiFi LGA 1700 Motherboard', brand: 'MSI', category: 'Placas base', imageSlug: 'msi-pro-b760m-a', basePriceCents: 13999, listPriceCents: 15999, rating: 4.5, reviewCount: 3123 },
  { title: 'ASRock B650M Pro RS WiFi AM5 Motherboard', brand: 'ASRock', category: 'Placas base', imageSlug: 'asrock-b650m-pro-rs', basePriceCents: 13999, listPriceCents: 15999, rating: 4.5, reviewCount: 1987 },
  { title: 'ASUS ROG Strix Z790-E Gaming WiFi II Motherboard', brand: 'ASUS', category: 'Placas base', imageSlug: 'asus-rog-strix-z790-e', basePriceCents: 39999, listPriceCents: 44999, rating: 4.6, reviewCount: 987 },

  // Fuentes de poder
  { title: 'Corsair RM850x 850W 80 Plus Gold Fully Modular PSU', brand: 'Corsair', category: 'Fuentes de poder', imageSlug: 'corsair-rm850x', basePriceCents: 11999, listPriceCents: 14999, rating: 4.8, reviewCount: 9823 },
  { title: 'Seasonic Focus GX-750 750W 80 Plus Gold PSU', brand: 'Seasonic', category: 'Fuentes de poder', imageSlug: 'seasonic-focus-gx-750', basePriceCents: 9999, listPriceCents: 11999, rating: 4.7, reviewCount: 4312 },
  { title: 'Corsair RM1000e 1000W 80 Plus Gold Fully Modular PSU', brand: 'Corsair', category: 'Fuentes de poder', imageSlug: 'corsair-rm1000e', basePriceCents: 15999, listPriceCents: 18999, rating: 4.7, reviewCount: 4321 },
  { title: 'Seasonic Prime TX-1000 1000W 80 Plus Titanium PSU', brand: 'Seasonic', category: 'Fuentes de poder', imageSlug: 'seasonic-prime-tx-1000', basePriceCents: 29999, listPriceCents: 34999, rating: 4.8, reviewCount: 876 },
  { title: 'EVGA SuperNOVA 850 G6 80 Plus Gold PSU', brand: 'EVGA', category: 'Fuentes de poder', imageSlug: 'evga-supernova-850-g6', basePriceCents: 12999, listPriceCents: 14999, rating: 4.7, reviewCount: 2345 },
  { title: 'Thermaltake Toughpower GF3 1000W Gold ATX 3.0 PSU', brand: 'Thermaltake', category: 'Fuentes de poder', imageSlug: 'thermaltake-toughpower-gf3-1000', basePriceCents: 14999, listPriceCents: 17999, rating: 4.6, reviewCount: 1654 },
  { title: 'MSI MPG A850G PCIE5 850W 80 Plus Gold PSU', brand: 'MSI', category: 'Fuentes de poder', imageSlug: 'msi-mpg-a850g', basePriceCents: 13999, listPriceCents: 15999, rating: 4.6, reviewCount: 1234 },
  { title: 'be quiet! Straight Power 12 850W Platinum PSU', brand: 'be quiet!', category: 'Fuentes de poder', imageSlug: 'bequiet-straight-power-12-850', basePriceCents: 17999, listPriceCents: 19999, rating: 4.7, reviewCount: 654 },
  { title: 'ASUS ROG Thor 1000W Platinum II PSU', brand: 'ASUS', category: 'Fuentes de poder', imageSlug: 'asus-rog-thor-1000p', basePriceCents: 26999, listPriceCents: 29999, rating: 4.6, reviewCount: 543 },
  { title: 'Cooler Master MWE Gold 750 V2 Full Modular PSU', brand: 'Cooler Master', category: 'Fuentes de poder', imageSlug: 'coolermaster-mwe-gold-750-v2', basePriceCents: 8999, listPriceCents: 10999, rating: 4.5, reviewCount: 2876 },

  // Gabinetes
  { title: 'NZXT H5 Flow Mid-Tower ATX PC Case', brand: 'NZXT', category: 'Gabinetes', imageSlug: 'nzxt-h5-flow', basePriceCents: 9499, listPriceCents: 10999, rating: 4.7, reviewCount: 5623 },
  { title: 'Corsair 4000D Airflow Mid-Tower ATX Case', brand: 'Corsair', category: 'Gabinetes', imageSlug: 'corsair-4000d-airflow', basePriceCents: 9499, listPriceCents: 11999, rating: 4.7, reviewCount: 12034 },
  { title: 'Fractal Design North ATX Mid Tower Case', brand: 'Fractal Design', category: 'Gabinetes', imageSlug: 'fractal-design-north', basePriceCents: 13999, listPriceCents: 15999, rating: 4.7, reviewCount: 3210 },
  { title: 'Lian Li Lancool 216 Mid Tower Case', brand: 'Lian Li', category: 'Gabinetes', imageSlug: 'lian-li-lancool-216', basePriceCents: 10999, listPriceCents: 12999, rating: 4.7, reviewCount: 2765 },
  { title: 'NZXT H7 Flow Mid-Tower ATX Case', brand: 'NZXT', category: 'Gabinetes', imageSlug: 'nzxt-h7-flow', basePriceCents: 12999, listPriceCents: 14999, rating: 4.7, reviewCount: 1987 },
  { title: 'Corsair 5000D Airflow Mid-Tower ATX Case', brand: 'Corsair', category: 'Gabinetes', imageSlug: 'corsair-5000d-airflow', basePriceCents: 15999, listPriceCents: 18999, rating: 4.7, reviewCount: 2345 },
  { title: 'Phanteks Eclipse G360A Mid Tower Case', brand: 'Phanteks', category: 'Gabinetes', imageSlug: 'phanteks-eclipse-g360a', basePriceCents: 9999, listPriceCents: 11999, rating: 4.5, reviewCount: 1234 },
  { title: 'Cooler Master MasterBox TD500 Mesh Mid Tower', brand: 'Cooler Master', category: 'Gabinetes', imageSlug: 'coolermaster-masterbox-td500', basePriceCents: 9999, listPriceCents: 11999, rating: 4.5, reviewCount: 3456 },
  { title: 'Lian Li O11 Dynamic EVO Mid Tower Case', brand: 'Lian Li', category: 'Gabinetes', imageSlug: 'lian-li-o11-dynamic-evo', basePriceCents: 15999, listPriceCents: 17999, rating: 4.7, reviewCount: 4321 },
  { title: 'Fractal Design Pop Air RGB Mid Tower Case', brand: 'Fractal Design', category: 'Gabinetes', imageSlug: 'fractal-pop-air', basePriceCents: 8999, listPriceCents: 10999, rating: 4.6, reviewCount: 1654 },

  // Refrigeración
  { title: 'Noctua NH-D15 Dual Tower CPU Cooler', brand: 'Noctua', category: 'Refrigeración', imageSlug: 'noctua-nh-d15', basePriceCents: 10995, listPriceCents: 11995, rating: 4.8, reviewCount: 15432 },
  { title: 'NZXT Kraken 240 AIO Liquid CPU Cooler', brand: 'NZXT', category: 'Refrigeración', imageSlug: 'nzxt-kraken-240', basePriceCents: 13999, listPriceCents: 15999, rating: 4.4, reviewCount: 2912 },
  { title: 'Noctua NH-U12A chromax.black CPU Cooler', brand: 'Noctua', category: 'Refrigeración', imageSlug: 'noctua-nh-u12a', basePriceCents: 12995, listPriceCents: 13995, rating: 4.8, reviewCount: 3421 },
  { title: 'Cooler Master Hyper 212 Black Edition CPU Cooler', brand: 'Cooler Master', category: 'Refrigeración', imageSlug: 'coolermaster-hyper-212', basePriceCents: 3499, listPriceCents: 4499, rating: 4.5, reviewCount: 12345 },
  { title: 'DeepCool AK620 Dual Tower CPU Cooler', brand: 'DeepCool', category: 'Refrigeración', imageSlug: 'deepcool-ak620', basePriceCents: 6499, listPriceCents: 7499, rating: 4.7, reviewCount: 4321 },
  { title: 'ARCTIC Liquid Freezer III 360 AIO CPU Cooler', brand: 'ARCTIC', category: 'Refrigeración', imageSlug: 'arctic-liquid-freezer-iii-360', basePriceCents: 11999, listPriceCents: 13999, rating: 4.7, reviewCount: 2345 },
  { title: 'Corsair iCUE H150i Elite Capellix XT AIO', brand: 'Corsair', category: 'Refrigeración', imageSlug: 'corsair-icue-h150i-elite', basePriceCents: 18999, listPriceCents: 21999, rating: 4.5, reviewCount: 1654 },
  { title: 'Thermalright Peerless Assassin 120 SE CPU Cooler', brand: 'Thermalright', category: 'Refrigeración', imageSlug: 'thermalright-peerless-assassin-120-se', basePriceCents: 3899, listPriceCents: 4499, rating: 4.8, reviewCount: 8765 },
  { title: 'NZXT Kraken Elite 360 RGB AIO CPU Cooler', brand: 'NZXT', category: 'Refrigeración', imageSlug: 'nzxt-kraken-elite-360', basePriceCents: 28999, listPriceCents: 31999, rating: 4.5, reviewCount: 987 },
  { title: 'be quiet! Dark Rock Pro 5 CPU Cooler', brand: 'be quiet!', category: 'Refrigeración', imageSlug: 'bequiet-dark-rock-pro-5', basePriceCents: 9999, listPriceCents: 10999, rating: 4.8, reviewCount: 1234 },

  // Monitores
  { title: 'LG UltraGear 27GP850-B 27" QHD 165Hz Gaming Monitor', brand: 'LG', category: 'Monitores', imageSlug: 'lg-27gp850-b', basePriceCents: 34999, listPriceCents: 44999, rating: 4.6, reviewCount: 6234 },
  { title: 'Samsung Odyssey G55A 32" QHD 165Hz Curved Monitor', brand: 'Samsung', category: 'Monitores', imageSlug: 'samsung-odyssey-g55a', basePriceCents: 32999, listPriceCents: 39999, rating: 4.5, reviewCount: 4123 },
  { title: 'LG UltraGear 27GR95QE 27" OLED 240Hz Monitor', brand: 'LG', category: 'Monitores', imageSlug: 'lg-27gr95qe', basePriceCents: 79999, listPriceCents: 99999, rating: 4.6, reviewCount: 876 },
  { title: 'Samsung Odyssey Neo G9 49" DQHD 240Hz Curved', brand: 'Samsung', category: 'Monitores', imageSlug: 'samsung-odyssey-g9', basePriceCents: 129999, listPriceCents: 149999, rating: 4.5, reviewCount: 654 },
  { title: 'Alienware AW3423DWF 34" QD-OLED Curved Monitor', brand: 'Alienware', category: 'Monitores', imageSlug: 'alienware-aw3423dwf', basePriceCents: 89999, listPriceCents: 109999, rating: 4.7, reviewCount: 1234 },
  { title: 'ASUS ROG Swift PG27AQN 27" 360Hz Gaming Monitor', brand: 'ASUS', category: 'Monitores', imageSlug: 'asus-rog-swift-pg27aqn', basePriceCents: 79999, listPriceCents: 89999, rating: 4.6, reviewCount: 543 },
  { title: 'MSI Optix G274QPF-QD 27" QHD 170Hz Monitor', brand: 'MSI', category: 'Monitores', imageSlug: 'msi-optix-g274qpf', basePriceCents: 29999, listPriceCents: 34999, rating: 4.6, reviewCount: 1876 },
  { title: 'Gigabyte M27Q 27" QHD 170Hz IPS Monitor', brand: 'Gigabyte', category: 'Monitores', imageSlug: 'gigabyte-m27q', basePriceCents: 27999, listPriceCents: 32999, rating: 4.6, reviewCount: 3456 },
  { title: 'Samsung Odyssey G70B 28" 4K 144Hz Monitor', brand: 'Samsung', category: 'Monitores', imageSlug: 'samsung-odyssey-g70b', basePriceCents: 49999, listPriceCents: 59999, rating: 4.5, reviewCount: 1987 },
  { title: 'AOC 24G2 24" FHD 144Hz Gaming Monitor', brand: 'AOC', category: 'Monitores', imageSlug: 'aoc-24g2', basePriceCents: 16999, listPriceCents: 19999, rating: 4.7, reviewCount: 5432 },

  // Laptops
  { title: 'ASUS ROG Strix G16 Gaming Laptop RTX 4060', brand: 'ASUS', category: 'Laptops', imageSlug: 'asus-rog-strix-g16', basePriceCents: 109999, listPriceCents: 139999, rating: 4.5, reviewCount: 4211 },
  { title: 'Lenovo Legion 5 Pro 16" RTX 4070 Gaming Laptop', brand: 'Lenovo', category: 'Laptops', imageSlug: 'lenovo-legion-5-pro', basePriceCents: 139999, listPriceCents: 159999, rating: 4.6, reviewCount: 3123 },
  { title: 'Dell XPS 15 RTX 4060 OLED Laptop', brand: 'Dell', category: 'Laptops', imageSlug: 'dell-xps-15', basePriceCents: 179999, listPriceCents: 199999, rating: 4.5, reviewCount: 1654 },
  { title: 'ASUS ZenBook 14 OLED Intel Ultra 7 Laptop', brand: 'ASUS', category: 'Laptops', imageSlug: 'asus-zenbook-14-oled', basePriceCents: 109999, listPriceCents: 124999, rating: 4.6, reviewCount: 2345 },
  { title: 'Acer Nitro 5 RTX 4060 15.6" Gaming Laptop', brand: 'Acer', category: 'Laptops', imageSlug: 'acer-nitro-5', basePriceCents: 89999, listPriceCents: 104999, rating: 4.4, reviewCount: 5432 },
  { title: 'Razer Blade 15 RTX 4070 Gaming Laptop', brand: 'Razer', category: 'Laptops', imageSlug: 'razer-blade-15', basePriceCents: 249999, listPriceCents: 279999, rating: 4.4, reviewCount: 876 },
  { title: 'HP Omen 16 RTX 4070 Gaming Laptop', brand: 'HP', category: 'Laptops', imageSlug: 'hp-omen-16', basePriceCents: 149999, listPriceCents: 169999, rating: 4.5, reviewCount: 1234 },
  { title: 'MSI Katana 15 RTX 4060 Gaming Laptop', brand: 'MSI', category: 'Laptops', imageSlug: 'msi-katana-15', basePriceCents: 99999, listPriceCents: 114999, rating: 4.4, reviewCount: 2876 },
  { title: 'Apple MacBook Air 13" M3 8GB 256GB', brand: 'Apple', category: 'Laptops', imageSlug: 'macbook-air-m3-13', basePriceCents: 109900, listPriceCents: 119900, rating: 4.8, reviewCount: 8765 },
  { title: 'Lenovo IdeaPad Gaming 3 RTX 3050 Laptop', brand: 'Lenovo', category: 'Laptops', imageSlug: 'lenovo-ideapad-gaming-3', basePriceCents: 69999, listPriceCents: 79999, rating: 4.4, reviewCount: 3456 },

  // Mouse
  { title: 'Logitech G Pro X Superlight 2 Wireless Gaming Mouse', brand: 'Logitech', category: 'Mouse', imageSlug: 'logitech-g-pro-x-superlight-2', basePriceCents: 13999, listPriceCents: 15999, rating: 4.6, reviewCount: 3812 },
  { title: 'Logitech MX Master 3S Wireless Mouse', brand: 'Logitech', category: 'Mouse', imageSlug: 'logitech-mx-master-3s', basePriceCents: 8999, listPriceCents: 9999, rating: 4.7, reviewCount: 28711 },
  { title: 'Razer DeathAdder V3 Pro Wireless Gaming Mouse', brand: 'Razer', category: 'Mouse', imageSlug: 'razer-deathadder-v3-pro', basePriceCents: 13999, listPriceCents: 14999, rating: 4.7, reviewCount: 2345 },
  { title: 'Razer Viper V3 Pro Wireless Gaming Mouse', brand: 'Razer', category: 'Mouse', imageSlug: 'razer-viper-v3-pro', basePriceCents: 15999, listPriceCents: 16999, rating: 4.7, reviewCount: 876 },
  { title: 'Logitech G502 X Plus Lightspeed Wireless Mouse', brand: 'Logitech', category: 'Mouse', imageSlug: 'logitech-g502-x-plus', basePriceCents: 14999, listPriceCents: 15999, rating: 4.6, reviewCount: 1987 },
  { title: 'SteelSeries Aerox 3 Wireless Gaming Mouse', brand: 'SteelSeries', category: 'Mouse', imageSlug: 'steelseries-aerox-3-wireless', basePriceCents: 7999, listPriceCents: 9999, rating: 4.4, reviewCount: 1234 },
  { title: 'Glorious Model O 2 Wireless Gaming Mouse', brand: 'Glorious', category: 'Mouse', imageSlug: 'glorious-model-o2', basePriceCents: 8999, listPriceCents: 9999, rating: 4.5, reviewCount: 1543 },
  { title: 'Razer Basilisk V3 Ergonomic Gaming Mouse', brand: 'Razer', category: 'Mouse', imageSlug: 'razer-basilisk-v3', basePriceCents: 6999, listPriceCents: 7999, rating: 4.6, reviewCount: 3456 },

  // Teclados
  { title: 'Logitech G915 TKL Wireless Mechanical Keyboard', brand: 'Logitech', category: 'Teclados', imageSlug: 'logitech-g915-tkl', basePriceCents: 19999, listPriceCents: 22999, rating: 4.6, reviewCount: 5234 },
  { title: 'Razer Huntsman V3 Pro TKL Gaming Keyboard', brand: 'Razer', category: 'Teclados', imageSlug: 'razer-huntsman-v3-pro', basePriceCents: 21999, listPriceCents: 24999, rating: 4.6, reviewCount: 987 },
  { title: 'Corsair K70 RGB Pro Mechanical Keyboard', brand: 'Corsair', category: 'Teclados', imageSlug: 'corsair-k70-rgb-pro', basePriceCents: 15999, listPriceCents: 17999, rating: 4.7, reviewCount: 2345 },
  { title: 'Keychron Q1 Pro Wireless Mechanical Keyboard', brand: 'Keychron', category: 'Teclados', imageSlug: 'keychron-q1-pro', basePriceCents: 19999, listPriceCents: 21999, rating: 4.7, reviewCount: 1234 },
  { title: 'Logitech MX Keys S Wireless Keyboard', brand: 'Logitech', category: 'Teclados', imageSlug: 'logitech-mx-keys-s', basePriceCents: 10999, listPriceCents: 11999, rating: 4.7, reviewCount: 5432 },
  { title: 'SteelSeries Apex Pro TKL Wireless Keyboard', brand: 'SteelSeries', category: 'Teclados', imageSlug: 'steelseries-apex-pro-tkl', basePriceCents: 24999, listPriceCents: 26999, rating: 4.5, reviewCount: 876 },
  { title: 'HyperX Alloy Origins 65 Mechanical Keyboard', brand: 'HyperX', category: 'Teclados', imageSlug: 'hyperx-alloy-origins-65', basePriceCents: 9999, listPriceCents: 11999, rating: 4.5, reviewCount: 1654 },
  { title: 'Razer BlackWidow V4 Pro Mechanical Keyboard', brand: 'Razer', category: 'Teclados', imageSlug: 'razer-blackwidow-v4', basePriceCents: 22999, listPriceCents: 24999, rating: 4.4, reviewCount: 765 },

  // Headsets
  { title: 'HyperX Cloud III Gaming Headset', brand: 'HyperX', category: 'Headsets', imageSlug: 'hyperx-cloud-iii', basePriceCents: 8999, listPriceCents: 9999, rating: 4.5, reviewCount: 8321 },
  { title: 'SteelSeries Arctis Nova Pro Wireless Headset', brand: 'SteelSeries', category: 'Headsets', imageSlug: 'steelseries-arctis-nova-pro', basePriceCents: 34999, listPriceCents: 36999, rating: 4.6, reviewCount: 1234 },
  { title: 'Logitech G Pro X 2 Lightspeed Gaming Headset', brand: 'Logitech', category: 'Headsets', imageSlug: 'logitech-g-pro-x-2-wireless', basePriceCents: 24999, listPriceCents: 26999, rating: 4.5, reviewCount: 876 },
  { title: 'Razer BlackShark V2 Pro Wireless Headset', brand: 'Razer', category: 'Headsets', imageSlug: 'razer-blackshark-v2-pro', basePriceCents: 17999, listPriceCents: 19999, rating: 4.6, reviewCount: 2345 },
  { title: 'Sony INZONE H9 Wireless Noise Canceling Headset', brand: 'Sony', category: 'Headsets', imageSlug: 'sony-inzone-h9', basePriceCents: 27999, listPriceCents: 29999, rating: 4.4, reviewCount: 654 },
  { title: 'Corsair Virtuoso MAX Wireless Gaming Headset', brand: 'Corsair', category: 'Headsets', imageSlug: 'corsair-virtuoso-max', basePriceCents: 29999, listPriceCents: 32999, rating: 4.5, reviewCount: 543 },
  { title: 'HyperX Cloud Alpha Wireless Gaming Headset', brand: 'HyperX', category: 'Headsets', imageSlug: 'hyperx-cloud-alpha-wireless', basePriceCents: 19999, listPriceCents: 21999, rating: 4.6, reviewCount: 1987 },
  { title: 'EPOS H6PRO Closed Acoustic Gaming Headset', brand: 'EPOS', category: 'Headsets', imageSlug: 'epos-h6pro', basePriceCents: 14999, listPriceCents: 17999, rating: 4.5, reviewCount: 432 },

  // Procesadores Intel LGA 1200 (10ª y 11ª generación)
  { title: 'Intel Core i9-10900K Desktop Processor 10 Cores up to 5.3 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i9-10900k', basePriceCents: 39999, listPriceCents: 52999, rating: 4.7, reviewCount: 6120 },
  { title: 'Intel Core i7-10700K Desktop Processor 8 Cores up to 5.1 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i7-10700k', basePriceCents: 27999, listPriceCents: 38999, rating: 4.7, reviewCount: 8740 },
  { title: 'Intel Core i5-10400F Desktop Processor 6 Cores up to 4.3 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i5-10400f', basePriceCents: 11999, listPriceCents: 15999, rating: 4.6, reviewCount: 12430 },
  { title: 'Intel Core i3-10100F Desktop Processor 4 Cores up to 4.3 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i3-10100f', basePriceCents: 8999, listPriceCents: 10999, rating: 4.5, reviewCount: 5310 },
  { title: 'Intel Core i9-11900K Desktop Processor 8 Cores up to 5.3 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i9-11900k', basePriceCents: 36999, listPriceCents: 53999, rating: 4.6, reviewCount: 4230 },
  { title: 'Intel Core i7-11700K Desktop Processor 8 Cores up to 5.0 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i7-11700k', basePriceCents: 24999, listPriceCents: 39999, rating: 4.6, reviewCount: 5980 },
  { title: 'Intel Core i5-11600K Desktop Processor 6 Cores up to 4.9 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i5-11600k', basePriceCents: 19999, listPriceCents: 26999, rating: 4.6, reviewCount: 3870 },
  { title: 'Intel Core i5-11400F Desktop Processor 6 Cores up to 4.4 GHz', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i5-11400f', basePriceCents: 13999, listPriceCents: 18999, rating: 4.6, reviewCount: 7420 },
]

function buildAsin(index: number, title: string): string {
  const suffix = hashString(title).toString(36).toUpperCase().padStart(6, '0').slice(-4)
  const sequence = index.toString(36).toUpperCase().padStart(4, '0')
  return `B0${sequence}${suffix}`
}

export const CATALOG: DemoCatalogItem[] = DEFINITIONS.map((item, index) => ({
  ...item,
  asin: buildAsin(index, item.title),
}))

export const CATALOG_BY_ASIN = new Map(CATALOG.map((item) => [item.asin, item]))

export const CATALOG_CATEGORIES = [...new Set(CATALOG.map((item) => item.category))]
