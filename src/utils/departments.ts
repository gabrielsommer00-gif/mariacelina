import type { Category, CategoryGroup, Department, ProductCondition } from '../types';

export const DEPARTMENT_GROUPS: Record<Department, CategoryGroup[]> = {
  feminino: ['Roupas', 'Calçados', 'Acessórios e Bijuterias'],
  masculino: ['Roupas', 'Calçados', 'Acessórios'],
};

export const DEPARTMENT_LABELS: Record<
  Department,
  {
    title: string;
    short: string;
    subtitle: string;
    bannerImage: string;
    bannerAlt: string;
  }
> = {
  feminino: {
    title: 'MODA FEMININA',
    short: 'Feminino',
    subtitle:
      'Vestidos, blusas, alfaiataria, calçados e bijuterias selecionadas com olhar atento para compor looks elegantes e atemporais.',
    bannerImage: '',
    bannerAlt: 'Araras e acervo de Moda Feminina na boutique Maria Celina',
  },
  masculino: {
    title: 'MODA MASCULINA',
    short: 'Masculino',
    subtitle:
      'Camisas, polos, alfaiataria, jeans, calçados e acessórios masculinos com curadoria clássica, excelente caimento e custo-benefício.',
    bannerImage: '',
    bannerAlt: 'Araras e acervo de Moda Masculina na boutique Maria Celina',
  },
};

export const THRIFT_CONDITIONS: ProductCondition[] = [
  'Novo com etiqueta',
  'Novo sem etiqueta',
  'Seminovo',
  'Usado em ótimo estado',
  'Usado com sinais de uso',
];

export const ALL_PRODUCT_CONDITIONS: ProductCondition[] = [
  ...THRIFT_CONDITIONS,
  'Seminovo impecável',
  'Ótimo estado',
  'Vintage selecionado',
  'Não especificado',
];

export function slugifyText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function buildCategoryEntries(
  department: Department,
  prefix: string,
  groups: Array<{ group: CategoryGroup; names: string[] }>,
  startOrder: number
): Category[] {
  const result: Category[] = [];
  let order = startOrder;
  for (const { group, names } of groups) {
    for (const name of names) {
      const slug = slugifyText(name);
      result.push({
        id: `${prefix}-${slug}`,
        name,
        slug,
        department,
        group,
        active: true,
        order: order++,
      });
    }
  }
  return result;
}

export const DEFAULT_FEMININO_CATEGORIES: Category[] = buildCategoryEntries(
  'feminino',
  'fem',
  [
    {
      group: 'Roupas',
      names: [
        'Blusas',
        'Camisetas',
        'Camisas',
        'Vestidos',
        'Saias',
        'Shorts',
        'Bermudas',
        'Calças',
        'Jeans',
        'Macacões',
        'Conjuntos',
        'Casacos e jaquetas',
        'Moda fitness',
      ],
    },
    {
      group: 'Calçados',
      names: ['Sandálias', 'Sapatos', 'Tênis', 'Botas', 'Rasteirinhas', 'Chinelos'],
    },
    {
      group: 'Acessórios e Bijuterias',
      names: [
        'Colares',
        'Pulseiras',
        'Brincos',
        'Anéis',
        'Bolsas',
        'Cintos',
        'Lenços',
        'Óculos',
        'Outros acessórios',
      ],
    },
  ],
  1
);

export const DEFAULT_MASCULINO_CATEGORIES: Category[] = buildCategoryEntries(
  'masculino',
  'masc',
  [
    {
      group: 'Roupas',
      names: [
        'Camisetas',
        'Camisas',
        'Polos',
        'Shorts',
        'Bermudas',
        'Calças',
        'Jeans',
        'Calças sociais',
        'Casacos e jaquetas',
        'Moletons',
        'Conjuntos',
        'Moda fitness',
      ],
    },
    {
      group: 'Calçados',
      names: ['Tênis', 'Sapatos', 'Botas', 'Sandálias', 'Chinelos'],
    },
    {
      group: 'Acessórios',
      names: [
        'Cintos',
        'Carteiras',
        'Bonés',
        'Óculos',
        'Relógios',
        'Bolsas e mochilas',
        'Outros acessórios',
      ],
    },
  ],
  100
);

export const DEFAULT_ALL_CATEGORIES: Category[] = [
  ...DEFAULT_FEMININO_CATEGORIES,
  ...DEFAULT_MASCULINO_CATEGORIES,
];

export function groupCategoriesByDepartment(
  categories: Category[],
  department: Department
): Array<{ group: CategoryGroup; items: Category[] }> {
  const deptCategories = categories
    .filter((c) => c.department === department)
    .sort((a, b) => a.order - b.order);

  const expectedGroups = DEPARTMENT_GROUPS[department];
  const grouped: Array<{ group: CategoryGroup; items: Category[] }> = [];

  for (const group of expectedGroups) {
    const items = deptCategories.filter((c) => c.group === group);
    if (items.length > 0) {
      grouped.push({ group, items });
    }
  }

  // Catch any custom category whose group fell outside expectedGroups
  const extraItems = deptCategories.filter((c) => !expectedGroups.includes(c.group));
  if (extraItems.length > 0) {
    grouped.push({
      group: expectedGroups[0],
      items: extraItems,
    });
  }

  return grouped;
}
