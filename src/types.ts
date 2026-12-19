export type Department = 'feminino' | 'masculino';

export type CategoryGroup =
  | 'Roupas'
  | 'Calçados'
  | 'Acessórios e Bijuterias'
  | 'Acessórios';

export type ProductStatus = 'Disponível' | 'Reservado' | 'Vendido' | 'Inativo';

export type ProductCondition =
  | 'Novo com etiqueta'
  | 'Novo sem etiqueta'
  | 'Seminovo'
  | 'Usado em ótimo estado'
  | 'Usado com sinais de uso'
  | 'Seminovo impecável'
  | 'Ótimo estado'
  | 'Vintage selecionado'
  | 'Não especificado';

export interface Product {
  id: string;
  name: string;
  description: string;
  department: Department;
  categoryId: string;
  categoryName: string;
  subcategory?: string;
  brand?: string;
  price: number;
  promoPrice?: number | null;
  size: string;
  color: string;
  condition: ProductCondition;
  stockQuantity?: number;
  images: string[];
  createdAt: string;
  status: ProductStatus;
  isFeaturedOffer: boolean;
  isDemo: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  department: Department;
  group: CategoryGroup;
  active: boolean;
  order: number;
}

export type DeliveryPreference =
  | 'Retirada na loja'
  | 'Entrega a combinar'
  | 'A definir no atendimento';

export type RequestStatus =
  | 'Aguardando verificação de estoque'
  | 'Produto disponível'
  | 'Produto indisponível'
  | 'Necessita de alternativa'
  | 'Aguardando confirmação do cliente'
  | 'Pedido confirmado'
  | 'Recusado';

export interface RequestItem {
  productId: string;
  name: string;
  description: string;
  department?: Department;
  size: string;
  condition: string;
  quantity: number;
  price: number;
  image: string;
  isDemo: boolean;
  stockStatusAtRequest: ProductStatus;
}

export interface OrderRequest {
  id: string;
  protocol: string;
  idempotencyKey?: string;
  customerName: string;
  customerWhatsapp: string;
  customerCityNeighborhood: string;
  deliveryPreference: DeliveryPreference;
  notes: string;
  questions: string;
  items: RequestItem[];
  totalQuantity: number;
  subtotal: number;
  status: RequestStatus;
  stockNote: string;
  suggestedProductIds: string[];
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BagEntry {
  productId: string;
  quantity: number;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  address: string;
  neighborhood: string;
  cityState: string;
  phoneDisplay: string;
  whatsappNumber: string;
  instagramUrl: string;
  instagramHandle: string;
  hours: string;
  aboutText: string;
  logoUrl: string;
}

export type DemoImagePlacement =
  | 'category_showcase'
  | 'department_showcase'
  | 'department_banner';

export interface DemoShowcaseImage {
  id: string;
  contentType: 'IMAGEM DEMONSTRATIVA — NÃO COMERCIALIZÁVEL';
  imageUrl: string;
  department: Department;
  categoryId: string;
  categoryName: string;
  title: string;
  visualNotes: string;
  placements: DemoImagePlacement[];
  needsConfirmation: boolean;
  confirmationReason?: string;
  active: boolean;
  createdAt: string;
}

export interface PublicCatalogResponse {
  products: Product[];
  categories: Category[];
  demoImages: DemoShowcaseImage[];
  settings: StoreSettings;
}

export interface AdminStateResponse {
  products: Product[];
  categories: Category[];
  demoImages: DemoShowcaseImage[];
  requests: OrderRequest[];
  settings: StoreSettings;
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'department'; department: Department; categorySlug?: string; onlyOffers?: boolean }
  | { view: 'catalog'; department?: Department; categorySlug?: string; onlyOffers?: boolean; query?: string }
  | { view: 'product'; productId: string }
  | { view: 'privacy' }
  | { view: 'admin' };
