// src/admin/pages/ProductsManagement.jsx
import React, { useState, useEffect, useRef } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../API';
import { Plus, Trash2, Edit2, ArrowLeft, Upload, ExternalLink, FolderOpen, Search, Edit, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';

const NEW_CATEGORY = 'new';

const ProductsManagement = () => {
  // Katalog state'lari
  const [categories, setCategories] = useState([]);
  const [catalogs, setCatalogs] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCatalog, setSelectedCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);

  // Katalog dialog state'lari
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');
  const [newCatUz, setNewCatUz] = useState('');
  const [newCatRu, setNewCatRu] = useState('');
  const [titleUz, setTitleUz] = useState('');
  const [titleRu, setTitleRu] = useState('');
  const [parameters, setParameters] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Mahsulot dialog state'lari
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name_uz: '',
    name_ru: '',
    content_uz: '',
    content_ru: '',
    category_uz: '',
    category_ru: '',
    price: '',
    image: null,
    specification_uz: '',
    specification_ru: '',
  });

  const imageRef = useRef(null);
  const pdfRef = useRef(null);
  const newPdfRef = useRef(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchCategories(),
        fetchAllCatalogs(),
        fetchProducts()
      ]);
    } catch (error) {
      console.error('Maʼlumotlarni yuklashda xato:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories/');
      setCategories(res.data);
    } catch (err) {
      toast({ title: 'Xato', description: 'Kategoriyalar yuklanmadi', variant: 'destructive' });
    }
  };

  const fetchAllCatalogs = async () => {
    try {
      const res = await api.get('/product-pdfs/');
      setCatalogs(res.data);
    } catch (err) {
      toast({ title: 'Xato', description: 'Kataloglar yuklanmadi', variant: 'destructive' });
    }
  };

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const res = await api.get('/products/');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      toast({
        title: 'Xato',
        description: 'Mahsulotlarni yuklashda xatolik',
        variant: 'destructive',
      });
    } finally {
      setProductsLoading(false);
    }
  };

  const filteredCatalogs = selectedCategory
    ? catalogs.filter(p => p.category === selectedCategory.id)
    : [];

  const filteredProducts = products.filter(
    (p) =>
      p.name_uz?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.name_ru?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category_uz?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category_ru?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deleteCategory = async (catId) => {
    if (!window.confirm('Kategoriya va barcha kataloglar oʻchadi. Davom etasizmi?')) return;
    try {
      const catProds = catalogs.filter(p => p.category === catId);
      for (const p of catProds) await api.delete(`/product-pdfs/${p.id}/`);
      await api.delete(`/categories/${catId}/`);
      setCategories(prev => prev.filter(c => c.id !== catId));
      setCatalogs(prev => prev.filter(p => p.category !== catId));
      setSelectedCategory(null);
      toast({ title: 'Muvaffaqiyat', description: 'Kategoriya oʻchirildi' });
    } catch (err) {
      toast({ title: 'Xato', description: 'Oʻchirishda xatolik', variant: 'destructive' });
    }
  };

  const deleteCatalog = async (id) => {
    if (!window.confirm('Katalog oʻchirilsinmi?')) return;
    try {
      await api.delete(`/product-pdfs/${id}/`);
      setCatalogs(prev => prev.filter(p => p.id !== id));
      toast({ title: 'Oʻchirildi', description: 'Katalog oʻchirildi' });
    } catch (err) {
      toast({ title: 'Xato', description: 'Oʻchirishda xatolik', variant: 'destructive' });
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Siz ushbu mahsulotni o‘chirmoqchimisiz?')) {
      try {
        await api.delete(`/products/${productId}/`);
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        toast({ title: 'O‘chirildi', description: 'Mahsulot muvaffaqiyatli o‘chirildi' });
      } catch (err) {
        console.error(err);
        toast({
          title: 'Xato',
          description: 'Mahsulotni o‘chirishda xatolik',
          variant: 'destructive',
        });
      }
    }
  };

  const parseParametersToJson = (text) => {
    if (!text.trim()) return null;
    const obj = {};
    const lines = text.trim().split('\n');
    lines.forEach(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > -1) {
        const key = line.slice(0, colonIndex).trim();
        const value = line.slice(colonIndex + 1).trim();
        if (key && value) obj[key] = value;
      }
    });
    return Object.keys(obj).length > 0 ? JSON.stringify(obj) : null;
  };

  const jsonToParametersText = (jsonStr) => {
    if (!jsonStr) return '';
    try {
      const obj = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
      return Object.entries(obj)
        .map(([key, value]) => `${key}: ${value}`)
        .join('\n');
    } catch {
      return jsonStr;
    }
  };

  const handleUpload = async () => {
    if (!selectedOption || !titleUz.trim() || !imageFile || !pdfFile) {
      toast({ title: 'Xato', description: 'Barcha majburiy maydonlar toʻldirilishi kerak', variant: 'destructive' });
      return;
    }
    if (selectedOption === NEW_CATEGORY && !newCatUz.trim()) {
      toast({ title: 'Xato', description: 'Yangi kategoriya nomi kiriting', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      let catId = selectedOption;
      if (selectedOption === NEW_CATEGORY) {
        const res = await api.post('/categories/', {
          name_uz: newCatUz.trim(),
          name_ru: newCatRu.trim() || newCatUz.trim(),
        });
        catId = res.data.id;
        setCategories(prev => [...prev, res.data]);
      }

      const parametersJson = parseParametersToJson(parameters);

      const formData = new FormData();
      formData.append('pdf', pdfFile);
      formData.append('image', imageFile);
      formData.append('category', catId);
      formData.append('title', titleUz.trim());
      if (titleRu.trim()) formData.append('title_ru', titleRu.trim());
      if (parametersJson) formData.append('parameters', parametersJson);

      const res = await api.post('/product-pdfs/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setCatalogs(prev => [...prev, res.data]);
      toast({ title: 'Muvaffaqiyat', description: 'Katalog yuklandi' });
      resetForm();
      setOpenUploadDialog(false);
    } catch (err) {
      toast({ title: 'Xato', description: err.response?.data?.detail || 'Yuklashda xatolik', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleEditCatalog = async () => {
    if (!titleUz.trim()) return toast({ title: 'Xato', description: 'Nomi boʻsh boʻlmasligi kerak', variant: 'destructive' });

    setUploading(true);
    try {
      const parametersJson = parseParametersToJson(parameters);

      const formData = new FormData();
      formData.append('title', titleUz.trim());
      if (titleRu.trim()) formData.append('title_ru', titleRu.trim());
      if (parametersJson) formData.append('parameters', parametersJson);
      if (imageFile) formData.append('image', imageFile);

      await api.patch(`/product-pdfs/${selectedCatalog.id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast({ title: 'Yangilandi', description: 'Katalog yangilandi' });
      fetchAllCatalogs();
      setOpenEditDialog(false);
    } catch (err) {
      toast({ title: 'Xato', description: 'Yangilashda xatolik', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const updatePdfOnly = async () => {
    if (!pdfFile) {
      toast({ title: 'Xato', description: 'Yangi PDF fayl tanlang', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('pdf', pdfFile);

      await api.patch(`/product-pdfs/${selectedCatalog.id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast({ title: 'Muvaffaqiyat', description: 'PDF muvaffaqiyatli almashtirildi!' });

      setSelectedCatalog(null);
      setPdfFile(null);
      if (newPdfRef.current) newPdfRef.current.value = '';
      fetchAllCatalogs();
    } catch (err) {
      console.error("PDF almashtirish xatosi:", err.response?.data);
      toast({
        title: 'Xato',
        description: err.response?.data?.pdf?.[0] || 'PDF faylni almashtirib boʻlmadi',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedOption(''); setNewCatUz(''); setNewCatRu('');
    setTitleUz(''); setTitleRu(''); setParameters('');
    setImageFile(null); setPdfFile(null);
    if (imageRef.current) imageRef.current.value = '';
    if (pdfRef.current) pdfRef.current.value = '';
  };

  const openEditCatalog = (prod) => {
    setSelectedCatalog(prod);
    setTitleUz(prod.title || '');
    setTitleRu(prod.title_ru || '');
    setParameters(jsonToParametersText(prod.parameters));
    setImageFile(null);
    setOpenEditDialog(true);
  };

  const getLabel = (key) => {
    const labels = {
      name: 'Nomi',
      category: 'Kategoriya',
      specification: 'Texnik tavsif',
      price: 'Narxi',
      image: 'Rasm',
      description: 'Tavsif',
    };

    const base = key.replace(/_(uz|ru)$/, '');
    const langMatch = key.match(/_(uz|ru)$/);
    const lang = langMatch ? ` (${langMatch[1].toUpperCase()})` : '';

    return labels[base] ? labels[base] + lang : base.toUpperCase() + lang;
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name_uz: product.name_uz || '',
        name_ru: product.name_ru || '',
        content_uz: product.content_uz || '',
        content_ru: product.content_ru || '',
        category_uz: product.category_uz || '',
        category_ru: product.category_ru || '',
        price: product.price || '',
        image: null,
        specification_uz: formatSpecs(product.specifications_uz),
        specification_ru: formatSpecs(product.specifications_ru),
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name_uz: '',
        name_ru: '',
        content_uz: '',
        content_ru: '',
        category_uz: '',
        category_ru: '',
        price: '',
        image: null,
        specification_uz: '',
        specification_ru: '',
      });
    }
    setIsDialogOpen(true);
  };

  const formatSpecs = (specs) => {
    if (!specs || typeof specs !== 'object') return '';
    return Object.entries(specs)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (!value) return;

        if (key === 'specification_uz' || key === 'specification_ru') {
          const lines = value.split('\n').filter(Boolean);
          const obj = {};
          lines.forEach((line) => {
            const [k, v] = line.split(':').map((s) => s.trim());
            if (k && v) obj[k] = v;
          });
          formDataToSend.append(
            key.replace('specification', 'specifications'),
            JSON.stringify(obj)
          );
        } else {
          formDataToSend.append(key, value);
        }
      });

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}/`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast({ title: '✅ Muvaffaqiyat', description: 'Mahsulot muvaffaqiyatli yangilandi' });
      } else {
        await api.post('/products/', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast({ title: '✅ Muvaffaqiyat', description: 'Mahsulot muvaffaqiyatli qo\'shildi' });
      }

      handleCloseDialog();
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast({
        title: 'Xato',
        description: 'Mahsulotni saqlashda xatolik',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleView = (product) => {
    setViewingProduct(product);
    setIsViewDialogOpen(true);
  };

  return (
    <AdminLayout>
      <div className="p-6 min-h-screen">
        {/* Katalog qismi */}
        <div className="mb-12">
          <div className="flex gap-3 sm:gap-0 flex-col sm:flex-row sm:justify-between items-start sm:items-center mb-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Mahsulot Kataloglari
            </h1>
            <Button onClick={() => setOpenUploadDialog(true)} className="bg-gradient-to-r from-blue-600 to-indigo-600">
              <Plus className="w-5 h-5 mr-2" /> Yangi Katalog
            </Button>
          </div>

          {!selectedCategory ? (
            loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
              </div>
            ) : categories.length === 0 ? (
              <Card className="text-center py-20 bg-gray-800/50 border-gray-700">
                <p className="text-xl text-gray-400 mb-6">Hozircha kategoriya yoʻq</p>
                <Button onClick={() => setOpenUploadDialog(true)}>Birinchi katalog qoʻshish</Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {categories.map(cat => (
                  <Card
                    key={cat.id}
                    className="bg-gray-800/70 border border-gray-700 hover:border-purple-500 transition-all cursor-pointer group overflow-hidden"
                    onClick={() => setSelectedCategory(cat)}
                  >
                    <CardContent className="p-6 text-center relative">
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition"
                        onClick={(e) => { e.stopPropagation(); deleteCategory(cat.id); }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center">
                        <FolderOpen className="w-12 h-12 text-white" />
                      </div>
                      <h3 className="font-bold text-white">{cat.name_uz}</h3>
                      {cat.name_ru && <p className="text-sm text-gray-400 mt-1">{cat.name_ru}</p>}
                      <p className="text-2xl font-bold text-blue-600 mt-3">
                        {catalogs.filter(p => p.category === cat.id).length}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
              <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <button onClick={() => setSelectedCategory(null)} className="flex items-center gap-2 text-white/90 hover:text-white font-medium mb-3">
                  <ArrowLeft className="w-5 h-5" /> Orqaga
                </button>
                <h2 className="text-3xl font-bold">
                  {selectedCategory.name_uz} {selectedCategory.name_ru && `/ ${selectedCategory.name_ru}`}
                </h2>
              </div>

              {/* Desktop table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Katalog nomi</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 dark:text-gray-300">Rasm</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Xususiyatlar</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 dark:text-gray-300">Amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredCatalogs.map(prod => (
                      <tr key={prod.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer" onClick={() => setSelectedCatalog(prod)}>
                        <td className="px-6 py-5 font-medium text-gray-900 dark:text-white">
                          <div className="max-w-xs">
                            {prod.title || (prod.pdf ? decodeURIComponent(prod.pdf.split('/').pop().replace('.pdf', '').replace(/_/g, ' ')) : 'Nomsiz')}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex justify-center">
                            {prod.image ? (
                              <img src={prod.image} alt="rasm" className="w-32 h-24 object-cover rounded-lg shadow-md border" />
                            ) : (
                              <div className="w-32 h-24 bg-gray-200 border-2 border-dashed rounded-lg flex items-center justify-center text-gray-400 text-xs">
                                Rasm yoʻq
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm text-gray-700 dark:text-gray-300 max-w-md">
                          {prod.parameters ? (
                            <div className="whitespace-pre-line leading-relaxed line-clamp-3">
                              {jsonToParametersText(prod.parameters)}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">Xususiyatlar kiritilmagan</span>
                          )}
                        </td>
                        <td className="px-6 py-5 text-center space-x-3">
                          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); openEditCatalog(prod); }}>
                            <Edit2 className="w-4 h-4 text-black" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); deleteCatalog(prod.id); }}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                {filteredCatalogs.map(prod => (
                  <Card key={prod.id} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="relative">
                        {prod.image ? (
                          <img
                            src={prod.image}
                            alt="rasm"
                            className="w-full h-48 object-cover rounded-t-lg"
                          />
                        ) : (
                          <div className="w-full h-48 bg-gray-200 border-b border-gray-300 dark:border-gray-600 rounded-t-lg flex items-center justify-center text-gray-400">
                            <FolderOpen className="w-12 h-12" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3 flex space-x-2">
                          <Button
                            size="sm"
                            className="bg-white/90 hover:bg-white text-gray-800 backdrop-blur-sm"
                            onClick={(e) => { e.stopPropagation(); openEditCatalog(prod); }}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="bg-red-500/90 hover:bg-red-600 backdrop-blur-sm"
                            onClick={(e) => { e.stopPropagation(); deleteCatalog(prod.id); }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-3 line-clamp-2">
                          {prod.title || (prod.pdf ? decodeURIComponent(prod.pdf.split('/').pop().replace('.pdf', '').replace(/_/g, ' ')) : 'Nomsiz')}
                        </h3>

                        <div className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                          {prod.parameters ? (
                            <div className="line-clamp-3 whitespace-pre-line leading-relaxed">
                              {jsonToParametersText(prod.parameters)}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">Xususiyatlar kiritilmagan</span>
                          )}
                        </div>

                        <Button
                          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                          onClick={() => setSelectedCatalog(prod)}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          PDF ni ochish
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Mahsulotlar qismi */}
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="relative flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
  <div className='flex-1'>
    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
      Mahsulotlarni Boshqarish
    </h1>
    <p className="text-gray-400">Fabrika mahsulotlarini boshqaring</p>
  </div>
  <div className="flex justify-end">
    <Button
      onClick={() => handleOpenDialog()}
      className="bg-gradient-to-r w-full sm:w-52 from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg shadow-blue-500/20"
    >
      <Plus className="mr-2" size={20} />
      Mahsulot Qo'shish
    </Button>
  </div>
</div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
            <Input
              placeholder="Mahsulotlarni qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-900/50 border-gray-800 text-gray-100 placeholder:text-gray-500"
            />
          </div>

          {productsLoading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-cyan-600 border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="bg-gray-900/50 border-gray-800 hover:border-gray-700 transition-all duration-300 hover:transform hover:scale-105 backdrop-blur-sm group"
                >
                  <CardContent className="p-0">
                    <div className="relative overflow-hidden rounded-t-lg">
                      <img
                        src={product.image || product.image_url || ''}
                        alt={product.name_uz}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute top-2 right-2 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Button size="sm" onClick={() => handleView(product)} className="bg-gray-900/90 text-white">
                          <Eye size={16} />
                        </Button>
                        <Button size="sm" onClick={() => handleOpenDialog(product)} className="bg-blue-600 text-white">
                          <Edit size={16} />
                        </Button>
                        <Button size="sm" onClick={() => handleDeleteProduct(product.id)} className="bg-red-600 text-white">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-semibold break-words whitespace-normal text-gray-100 mb-2">{product.name_uz}</h3>
                      <p className="text-gray-400 text-sm line-clamp-2">{product.content_uz || product.content_ru}</p>
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-1 rounded-full">
                          {product.category_uz}
                        </span>
                        <span className="text-green-400 font-bold text-sm">${product.price}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* PDF Modal */}
        <Dialog open={!!selectedCatalog} onOpenChange={() => setSelectedCatalog(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">
                {selectedCatalog?.title ||
                  (selectedCatalog?.pdf && decodeURIComponent(selectedCatalog.pdf.split('/').pop().replace('.pdf', ''))) ||
                  'Katalog'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="flex justify-end">
                <Button
                  onClick={() => newPdfRef.current?.click()}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  <Upload className="w-4 h-4 mr-2" /> Yangi PDF yuklash
                </Button>
              </div>

              {pdfFile && (
                <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-lg">
                  <p className="text-green-700 dark:text-green-300 font-medium">
                    Tanlangan: {pdfFile.name}
                  </p>
                  <Button
                    onClick={updatePdfOnly}
                    disabled={uploading}
                    className="mt-3 bg-green-600 hover:bg-green-700"
                  >
                    {uploading ? 'Yuklanmoqda...' : 'PDF ni almashtirish'}
                  </Button>
                </div>
              )}

              <iframe
                src={selectedCatalog?.pdf}
                className="w-full h-96 border-2 border-gray-300 rounded-lg"
                title="PDF Preview"
              />

              <a
                href={selectedCatalog?.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
              >
                <ExternalLink className="w-5 h-5" /> To'liq ekranda ochish
              </a>
            </div>

            <input
              ref={newPdfRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setPdfFile(e.target.files[0]);
                }
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Yangi Katalog Yuklash */}
        <Dialog open={openUploadDialog} onOpenChange={setOpenUploadDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yangi Katalog Qo'shish</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div>
                <Label>Kategoriya</Label>
                <Select value={selectedOption} onValueChange={setSelectedOption}>
                  <SelectTrigger><SelectValue placeholder="Tanlang" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name_uz}</SelectItem>
                    ))}
                    <SelectItem value={NEW_CATEGORY}>+ Yangi kategoriya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {selectedOption === NEW_CATEGORY && (
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Nomi (uz)" value={newCatUz} onChange={e => setNewCatUz(e.target.value)} />
                  <Input placeholder="Nomi (ru)" value={newCatRu} onChange={e => setNewCatRu(e.target.value)} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Nomi (uz) *</Label><Input value={titleUz} onChange={e => setTitleUz(e.target.value)} /></div>
                <div><Label>Nomi (ru)</Label><Input value={titleRu} onChange={e => setTitleRu(e.target.value)} /></div>
              </div>

              <div>
                <Label>Xususiyatlar (Sreda, PN, DN, Temp, GOST va h.k.)</Label>
                <textarea
                  rows={8}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-600 resize-none"
                  placeholder={`Sreda: suv, bug'\nPN: 1.6 MPa\nDN: 50-300\nTemperatura: +425°C\nGOST: 5762-2002`}
                  value={parameters}
                  onChange={(e) => setParameters(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-2">Har bir xususiyatni yangi qatorga yozing</p>
              </div>

              <div><Label>Rasm *</Label><Input ref={imageRef} type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
              <div><Label>PDF *</Label><Input ref={pdfRef} type="file" accept=".pdf" onChange={e => setPdfFile(e.target.files?.[0] || null)} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setOpenUploadDialog(false); resetForm(); }}>Bekor</Button>
              <Button onClick={handleUpload} disabled={uploading}>Yuklash</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Katalog Tahrirlash */}
        <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Katalogni Tahrirlash</DialogTitle></DialogHeader>
            <div className="space-y-5 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Nomi (uz)</Label><Input value={titleUz} onChange={e => setTitleUz(e.target.value)} /></div>
                <div><Label>Nomi (ru)</Label><Input value={titleRu} onChange={e => setTitleRu(e.target.value)} /></div>
              </div>

              <div>
                <Label>Xususiyatlar</Label>
                <textarea
                  rows={8}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-600 resize-none"
                  value={parameters}
                  onChange={(e) => setParameters(e.target.value)}
                />
              </div>

              <div><Label>Yangi rasm (ixtiyoriy)</Label><Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenEditDialog(false)}>Bekor</Button>
              <Button onClick={handleEditCatalog} disabled={uploading}>Saqlash</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Mahsulot View Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="bg-gray-900 border-gray-800 text-gray-100 max-w-2xl max-h-[90vh] overflow-y-auto">
            {viewingProduct && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl w-[90%] break-all whitespace-normal font-bold">{viewingProduct.name_uz}</DialogTitle>
                </DialogHeader>
                <img
                  src={viewingProduct.image || viewingProduct.image_url || ''}
                  alt={viewingProduct.name_uz}
                  className="w-full h-64 object-cover rounded-lg mb-4"
                />
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Tavsif (UZ)</p>
                    <p className="text-gray-100 whitespace-pre-line">{viewingProduct.content_uz}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Tavsif (RU)</p>
                    <p className="text-gray-100 whitespace-pre-line">{viewingProduct.content_ru}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Texnik tavsif (UZ)</p>
                    <ul className="list-disc pl-5 text-gray-100">
                      {Object.entries(viewingProduct.specifications_uz || {}).map(([key, value]) => (
                        <li key={key}>{key}: {value}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Texnik tavsif (RU)</p>
                    <ul className="list-disc pl-5 text-gray-100">
                      {Object.entries(viewingProduct.specifications_ru || {}).map(([key, value]) => (
                        <li key={key}>{key}: {value}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-sm">
                      {viewingProduct.category_uz}
                    </span>
                    <span className="text-green-400 font-bold text-lg">${viewingProduct.price}</span>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Mahsulot Add/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="bg-gray-900 border-gray-800 text-gray-100 max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                {editingProduct ? 'Mahsulotni Tahrirlash' : 'Mahsulot Qo\'shish'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {['name_uz','name_ru','category_uz','category_ru','specification_uz','specification_ru','price','content_uz','content_ru'].map((key) => (
                <div className="space-y-2" key={key}>
                  <Label>{getLabel(key)}</Label>
                  {key.startsWith('specification') ? (
                    <Textarea
                      value={formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-gray-100 min-h-28"
                      placeholder={key.includes('_uz') ? 'Rangi: Qora\nOg\'irligi: 2kg' : 'Цвет: Чёрный\nВес: 2 кг'}
                    />
                  ) : key.startsWith('content') ? (
                    <Textarea
                      value={formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-gray-100 min-h-28"
                    />
                  ) : (
                    <Input
                      value={formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-gray-100"
                      required
                    />
                  )}
                </div>
              ))}

              <div className="space-y-2">
                <Label>{getLabel('image')}</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                  className="bg-gray-800 border-gray-700 text-gray-100"
                  required={!editingProduct}
                />
                {(formData.image || editingProduct?.image || editingProduct?.image_url) && (
                  <img
                    src={
                      formData.image
                        ? URL.createObjectURL(formData.image)
                        : editingProduct?.image || editingProduct?.image_url
                    }
                    alt="Preview"
                    className="w-48 h-32 object-cover rounded-lg mt-2 border border-gray-700"
                  />
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                  className="border-gray-700 text-gray-300 hover:bg-gray-800"
                  disabled={isSubmitting}
                >
                  Bekor qilish
                </Button>
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (editingProduct ? 'Yangilanmoqda...' : 'Yaratilmoqda...') : (editingProduct ? 'Yangilash' : 'Yaratish')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default ProductsManagement;
