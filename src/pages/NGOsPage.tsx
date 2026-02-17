import { useState, useEffect } from 'react';
import { getAllNGOs } from '@/db/api';
import type { NGO } from '@/types/index';
import NGOCard from '@/components/shared/NGOCard';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Search } from 'lucide-react';

export default function NGOsPage() {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadNGOs();
  }, []);

  const loadNGOs = async () => {
    setLoading(true);
    const { data } = await getAllNGOs({ verification_status: 'approved' }, 100, 0);
    setNgos(data);
    setLoading(false);
  };

  const filteredNGOs = ngos.filter(
    (ngo) =>
      ngo.ngo_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ngo.working_sectors.some((sector) => sector.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Verified NGOs</h1>
        <p className="text-muted-foreground">
          Browse verified NGOs with transparency scores and risk ratings
        </p>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search NGOs or sectors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-48 w-full bg-muted" />
              <Skeleton className="h-4 w-3/4 bg-muted" />
              <Skeleton className="h-4 w-1/2 bg-muted" />
            </div>
          ))}
        </div>
      ) : filteredNGOs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No NGOs found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNGOs.map((ngo) => (
            <NGOCard key={ngo.id} ngo={ngo} />
          ))}
        </div>
      )}
    </div>
  );
}
