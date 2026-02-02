export type PackageListItem = {
  id: string;
  name: string;
  totalLeads: number;
  priceCents: number;
  pricePerLeadCents: number;
  highlight: boolean;
};

export type ListPackagesResult = {
  packages: PackageListItem[];
};
