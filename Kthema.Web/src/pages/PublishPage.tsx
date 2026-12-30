import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useKthemaStore } from '../store/kthemaStore';
import { PhotoUploadField } from '../components/PhotoUploadField';

const publishSchema = z.object({
  type: z.enum(['LOST', 'FOUND']),
  title: z.string().min(3, 'Titulli duhet të ketë të paktën 3 karaktere.'),
  category: z.string().min(1, 'Zgjidhni një kategori.'),
  location: z.string().min(2, 'Shkruani ose zgjidhni lokacionin.'),
  dateOccurred: z.string().min(1, 'Zgjidhni datën.'),
  description: z.string().min(10, 'Përshkrimi duhet të ketë të paktën 10 karaktere.'),
  imageUrl: z
    .string()
    .url('Vendosni një URL të vlefshme ose lëreni bosh.')
    .optional()
    .or(z.literal('')),
});

type PublishFormData = z.infer<typeof publishSchema>;

export function PublishPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { locations, users, addItem } = useKthemaStore();
  const [submitted, setSubmitted] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const isOrgStaff = user?.role === 'ORG_STAFF';

  const orgLocationName = (() => {
    if (!isOrgStaff || !user) return '';
    const matchedUser = users.find((u) => u.email === user.email || u.id === user.id);
    const loc = locations.find((l) => l.id === matchedUser?.assignedLocationId);
    return loc?.name ?? locations[0]?.name ?? 'Prishtina Mall';
  })();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PublishFormData>({
    resolver: zodResolver(publishSchema),
    defaultValues: {
      type: 'FOUND',
      category: 'Dokumente & Kuleta',
      location: 'Prishtina Mall',
      dateOccurred: new Date().toISOString().slice(0, 10),
      imageUrl: '',
    },
  });

  useEffect(() => {
    if (isOrgStaff) {
      setValue('type', 'FOUND');
      if (orgLocationName) {
        setValue('location', orgLocationName);
      }
    }
  }, [isOrgStaff, orgLocationName, setValue]);

  const onSubmit = async (data: PublishFormData) => {
    const previewUrl = photos[0] ? URL.createObjectURL(photos[0]) : undefined;

    addItem({
      title: data.title,
      description: data.description,
      type: data.type,
      category: data.category,
      location: data.location,
      dateOccurred: data.dateOccurred,
      imageUrl: previewUrl || data.imageUrl || undefined,
      organizationName: isOrgStaff ? data.location : undefined,
    });

    setSubmitted(true);
    setTimeout(() => navigate('/'), 900);
  };

  return (
    <div className="animate-fade-up mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-6 py-6 text-white sm:px-8">
        <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-blue-500/25 blur-2xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-100">
            <Sparkles className="h-3 w-3" />
            Njoftim i ri
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">Publiko njoftim të ri</h1>
          <p className="mt-1 text-sm text-slate-300">
            {isOrgStaff
              ? `Si staf i administratës, publikoni sende të gjetura për zonën ${orgLocationName}.`
              : 'Plotëso të dhënat e sendit të humbur ose të gjetur.'}
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {submitted && (
          <div className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Njoftimi u ruajt. Po kthehesh te faqja kryesore...
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700">Lloji i njoftimit</label>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium transition has-checked:border-blue-600 has-checked:bg-blue-50/70">
                <input type="radio" value="FOUND" {...register('type')} className="accent-blue-600" />
                I gjetur
              </label>
              <label
                className={`flex items-center gap-2.5 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium transition has-checked:border-blue-600 has-checked:bg-blue-50/70 ${
                  isOrgStaff ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  value="LOST"
                  disabled={isOrgStaff}
                  {...register('type')}
                  className="accent-blue-600"
                />
                I humbur
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Titulli</label>
            <input
              {...register('title')}
              placeholder="p.sh. Çelësa apartamenti me varëse"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Kategoria</label>
              <select
                {...register('category')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              >
                <option value="Dokumente & Kuleta">Dokumente & Kuleta</option>
                <option value="Çelësa">Çelësa</option>
                <option value="Elektronikë">Elektronikë</option>
                <option value="Veshje & Çanta">Veshje & Çanta</option>
                <option value="Të tjera">Të tjera</option>
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-rose-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Data</label>
              <input
                type="date"
                {...register('dateOccurred')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              />
              {errors.dateOccurred && (
                <p className="mt-1 text-xs text-rose-600">{errors.dateOccurred.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Lokacioni</label>
            <select
              {...register('location')}
              disabled={isOrgStaff}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 disabled:bg-slate-100"
            >
              {locations
                .filter((loc) => loc.isActive)
                .map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name} ({loc.city})
                  </option>
                ))}
            </select>
            {errors.location && (
              <p className="mt-1 text-xs text-rose-600">{errors.location.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Fotot e sendit (opsionale)
            </label>
            <div className="mt-1.5">
              <PhotoUploadField files={photos} onChange={setPhotos} maxFiles={5} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Përshkrimi</label>
            <textarea
              rows={4}
              {...register('description')}
              placeholder="Jepni detaje dalluese pa ekspozuar informacione sensitive..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Anulo
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
            >
              Publiko njoftimin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}