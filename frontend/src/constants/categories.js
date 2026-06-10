import { MapPin, FileText, Globe, GraduationCap, Brain, Laptop } from 'lucide-react';

const categories = [
  { id: 'directions', name: 'Directions', icon: MapPin, gradient: 'from-blue-500 to-cyan-500' },
  { id: 'forms', name: 'Forms', icon: FileText, gradient: 'from-green-500 to-emerald-500' },
  { id: 'translation', name: 'Translation', icon: Globe, gradient: 'from-purple-500 to-pink-500' },
  { id: 'academic', name: 'Academic', icon: GraduationCap, gradient: 'from-orange-500 to-red-500' },
  { id: 'emotional', name: 'Support', icon: Brain, gradient: 'from-pink-500 to-rose-500' },
  { id: 'digital', name: 'Digital Help', icon: Laptop, gradient: 'from-indigo-500 to-violet-500' }
];

export default categories;
