import type {
  AvailabilityStatus,
  CollaborationType,
  ProductCondition,
  ServiceModality,
} from './types';

export const PRODUCT_CATEGORIES: string[] = [
  'Informatique et électronique',
  'Téléphones et accessoires',
  'Mode et habillement',
  'Maison et décoration',
  'Alimentation et agroalimentaire',
  'Agriculture',
  'Construction et BTP',
  'Beauté et cosmétique',
  'Livres et fournitures',
  'Véhicules et accessoires',
  'Matériel professionnel',
  'Autres',
];

export const SERVICE_CATEGORIES: string[] = [
  'Architecture et ingénierie',
  'Construction et BTP',
  'Informatique et développement',
  'Design graphique',
  'Communication et marketing',
  'Comptabilité et gestion',
  'Secrétariat et assistance administrative',
  'Formation et enseignement',
  'Transport et logistique',
  'Événementiel',
  'Agriculture',
  'Réparation et maintenance',
  'Beauté et bien-être',
  'Conseil professionnel',
  'Autres services',
];

export const TALENT_PROFESSIONS: string[] = [
  'Graphiste',
  'Développeur',
  'Architecte',
  'Dessinateur projeteur',
  'Comptable',
  'Secrétaire',
  'Photographe',
  'Vidéaste',
  'Artisan',
  'Technicien',
  'Enseignant',
  'Traducteur',
  'Commercial',
  'Consultant',
  'Entrepreneur',
];

export const COLLABORATION_TYPES: CollaborationType[] = [
  'Emploi',
  'Mission ponctuelle',
  'Freelance',
  'Stage',
  'Partenariat',
  'Sous-traitance',
  'Collaboration professionnelle',
];

export const PRODUCT_CONDITIONS: ProductCondition[] = [
  'Neuf',
  'Occasion',
  'Reconditionné',
];

export const SERVICE_MODALITIES: ServiceModality[] = [
  'En ligne',
  'Sur place',
  'Les deux',
];

export const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Disponible',
  'Sous 48h',
  'Sur rendez-vous',
  'Indisponible',
];

export const CAMEROON_LOCATIONS: string[] = [
  'Douala',
  'Yaoundé',
  'Bafoussam',
  'Kribi',
  'Limbé',
  'Buea',
  'Garoua',
  'Bamenda',
  'Maroua',
  'Ngaoundéré',
  'En ligne / National',
];
