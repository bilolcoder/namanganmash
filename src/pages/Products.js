// src/pages/Products.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { Search, Filter, ChevronRight, FolderOpen, ArrowLeft, ExternalLink } from 'lucide-react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = 'https://tokenized.pythonanywhere.com/api';

// Token bilan va tokensiz so'rov qilish uchun funksiya
const makeApiRequest = async (endpoint) => {
  try {
    // Avval tokensiz urinib ko'ramiz
    const response = await axios.get(`${API_BASE}${endpoint}`);
    return response;
  } catch (error) {
    if (error.response?.status === 401) {
      // Agar 401 xatosi bo'lsa, token bilan urinib ko'ramiz
      const token = localStorage.getItem('token');
      if (token) {
        const authResponse = await axios.get(`${API_BASE}${endpoint}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        return authResponse;
      }
    }
    throw error;
  }
};

// Custom Select Komponenti
const CustomSelect = ({ value, onChange, options, placeholder, t }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Select trigger */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="
          w-full
          pl-12 pr-5 py-3.5
          bg-white/90
          backdrop-blur-sm
          rounded-xl
          border-2 border-transparent
          focus:border-indigo-500
          focus:outline-none
          transition-all
          duration-300
          cursor-pointer
          shadow-[0px_0_8px_0px_rgba(30,144,255,0.3)]
          text-gray-800
          font-medium
          hover:shadow-[0px_0_12px_0px_rgba(30,144,255,0.4)]
          hover:bg-white
          flex
          items-center
          justify-between
          relative
          z-10
        "
      >
        <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-indigo-500 w-5 h-5 z-10" />
        <span>
          {value === 'all'
            ? placeholder
            : options.find(opt => opt.value === value)?.label || value
          }
        </span>

        {/* Dropdown icon */}
        <svg
          className={`w-5 h-5 text-indigo-600 transition-transform duration-300 ml-3 ${isOpen ? 'rotate-180' : ''
            }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="
          absolute
          top-full
          left-0
          right-0
          mt-2
          bg-white/95
          backdrop-blur-sm
          rounded-xl
          border
          border-gray-200
          shadow-2xl
          z-50
          max-h-60
          overflow-y-auto
          transform
          transition-all
          duration-300
          ease-out
        ">
          {options.map((option, index) => (
            <div
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={`
                px-2
                py-1
                cursor-pointer
                transition-all
                duration-200
                ease-in-out
                border-b
                border-gray-100
                first:rounded-t-xl
                last:rounded-b-xl
                last:border-b-0
                hover:bg-gradient-to-r
                hover:from-indigo-50
                hover:to-purple-50
                hover:text-indigo-700
                hover:font-semibold
                hover:pl-4
                ${value === option.value
                  ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 font-semibold pl-8'
                  : 'text-gray-700'
                }
              `}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Products = () => {
  const { language, t } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPdfProduct, setSelectedPdfProduct] = useState(null);

  // Yangi qo'shilgan state'lar
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductCategory, setSelectedProductCategory] = useState('all');
  const [productItems, setProductItems] = useState([]);
  const [productCategories, setProductCategories] = useState([]);

  const location = useLocation();

  useEffect(() => {
    if (location.state?.selectedCategory) {
      setSelectedCategory(location.state.selectedCategory);
    }
  }, [location.state?.selectedCategory]);

  useEffect(() => {
    fetchCategories();
    fetchAllProducts();
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [productItems, searchTerm, selectedProductCategory, language]);

  const fetchCategories = async () => {
    try {
      const res = await makeApiRequest('/categories/');
      setCategories(res.data);
    } catch (err) {
      console.error('Kategoriyalar yuklanmadi:', err);
    }
  };

  const fetchAllProducts = async () => {
    try {
      const res = await makeApiRequest('/product-pdfs/');
      setProducts(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Kataloglar yuklanmadi:', err);
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await makeApiRequest('/products/');
      setProductItems(response.data);

      // Extract unique categories
      const cats = [...new Set(response.data.map(p => language === 'uz' ? p.category_uz : p.category_ru))];
      setProductCategories(cats);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const filterProducts = () => {
    let filtered = [...productItems];

    // Filter by search term
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(product => {
        const name =
          (language === 'uz' ? product.name_uz : product.name_ru) || '';
        const description =
          (language === 'uz' ? product.description_uz : product.description_ru) || '';
        const term = searchTerm.toLowerCase();

        return (
          name.toLowerCase().includes(term) ||
          description.toLowerCase().includes(term)
        );
      });
    }

    // Filter by category
    if (selectedProductCategory !== 'all') {
      filtered = filtered.filter(product => {
        const category =
          (language === 'uz' ? product.category_uz : product.category_ru) || '';
        return category === selectedProductCategory;
      });
    }

    setFilteredProducts(filtered);
  };

  const filteredPdfProducts = selectedCategory
    ? products.filter(p => p.category === selectedCategory.id)
    : [];

  // parameters ni chiroyli ko'rinishga keltirish
  const formatParameters = (params) => {
    if (!params) return <span className="text-gray-400 italic">Xususiyatlar yoʻq</span>;
    try {
      const obj = typeof params === 'string' ? JSON.parse(params) : params;
      return (
        <div className="space-y-1 text-sm">
          {Object.entries(obj).map(([key, value]) => (
            <div key={key}>
              <span className="font-medium text-gray-700">{key}:</span>{' '}
              <span className="text-gray-600">{value}</span>
            </div>
          ))}
        </div>
      );
    } catch {
      return <div className="whitespace-pre-line text-sm text-gray-600">{params}</div>;
    }
  };

  // Category options for custom select
  const categoryOptions = [
    { value: 'all', label: t('Barcha kategoriyalar', 'Все категории') },
    ...productCategories.map(cat => ({ value: cat, label: cat }))
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto max-w-7xl">

        {/* Sarlavha */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text  bg-gradient-to-r from-blue-600 to-indigo-600 mb-4">
            {t('Mahsulot Kataloglari', 'Каталоги продукции')}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {t('Barcha mahsulotlarimizning texnik hujjatlari va kataloglari', 'Технические каталоги всей нашей продукции')}
          </p>
        </div>

        {/* Kategoriyalar */}
        {!selectedCategory ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {categories.map(cat => {
              const count = products.filter(p => p.category === cat.id).length;
              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat)}
                  className="group cursor-pointer bg-white rounded-3xl shadow-xl hover:shadow-2xl transform hover:-translate-y-3 transition-all duration-400 border border-gray-100 overflow-hidden"
                >
                  <div className="p-8 text-center">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <FolderOpen className="w-14 h-14 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2 leading-tight">
                      {language === 'uz' ? cat.name_uz : cat.name_ru || cat.name_uz}
                    </h3>
                    <div className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                      {count}
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                      {t('ta mahsulot', 'продуктов')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Kataloglar Table */
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
            {/* Sarlavha */}
            <div className=" bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8">
              <button
                onClick={() => setSelectedCategory(null)}
                className="flex items-center gap-3 text-white/90 hover:text-white font-semibold text-lg transition mb-4"
              >
                <ArrowLeft className="w-6 h-6" />
                {t('Orqaga', 'Назад')}
              </button>
              <h2 className="text-4xl font-extrabold">
                {language === 'uz' ? selectedCategory.name_uz : selectedCategory.name_ru || selectedCategory.name_uz}
              </h2>
            </div>

            {/* Responsive Table — Mobil uchun karta, katta ekran uchun jadval */}
            <div className="w-full bg-white shadow-xl overflow-hidden border border-gray-200">
              {/* Desktop uchun klassik jadval */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">{t('Katalog nomi', 'Имя каталога')}</th>
                      <th className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wider">{t('Rasm', 'Картина')}</th>
                      <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">{t('Xususiyatlar', 'Функции')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredPdfProducts.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center py-16 text-gray-500 text-lg">
                          {t('Bu kategoriyada hali katalog yoʻq', 'В этой категории пока нет каталогов')}
                        </td>
                      </tr>
                    ) : (
                      filteredPdfProducts.map(prod => (
                        <tr
                          key={prod.id}
                          className="hover:bg-blue-50 transition cursor-pointer"
                          onClick={() => setSelectedPdfProduct(prod)}
                        >
                          <td className="px-6 py-5">
                            <div className="font-semibold text-gray-900 text-lg">
                              {prod.title ||
                                (prod.pdf
                                  ? decodeURIComponent(prod.pdf.split('/').pop().replace('.pdf', '').replace(/_/g, ' '))
                                  : 'Nomsiz katalog')}
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex justify-center">
                              {prod.image ? (
                                <img
                                  src={prod.image}
                                  alt="rasm"
                                  className="w-28 h-24 object-cover rounded-xl shadow-lg border"
                                />
                              ) : (
                                <div className="w-28 h-24 bg-gray-200 border-2 border-dashed rounded-xl flex items-center justify-center text-gray-400 text-xs">
                                  Rasm yoʻq
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-gray-700">
                            <div className="max-w-md">{formatParameters(prod.parameters)}</div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobil uchun karta koʻrinishi */}
              <div className="md:hidden">
                {filteredPdfProducts.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-lg">
                    {t('Bu kategoriyada hili katalog yoʻq', 'В этой категории пока нет каталогов')}
                  </div>
                ) : (
                  <div className="space-y-4 p-4">
                    {filteredPdfProducts.map(prod => (
                      <div
                        key={prod.id}
                        onClick={() => setSelectedPdfProduct(prod)}
                        className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-blue-100"
                      >
                        {/* Mobil sarlavha */}
                        <div className="flex items-start gap-4 mb-4">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt="rasm"
                              className="w-24 h-20 object-cover rounded-xl shadow-md flex-shrink-0"
                            />
                          ) : (
                            <div className="w-24 h-20 bg-gray-200 border-2 border-dashed rounded-xl flex items-center justify-center text-gray-400 text-xs">
                              No image
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 text-lg leading-tight">
                              {prod.title ||
                                (prod.pdf
                                  ? decodeURIComponent(prod.pdf.split('/').pop().replace('.pdf', '').replace(/_/g, ' '))
                                  : 'Nomsiz katalog')}
                            </h3>
                          </div>
                        </div>

                        {/* Xususiyatlar */}
                        <div className="bg-white/80 rounded-xl p-4 border border-blue-100">
                          <div className="text-sm text-gray-700 space-y-2">
                            {formatParameters(prod.parameters)}
                          </div>
                        </div>

                        {/* Ko'rish belgisi */}
                        <div className="mt-4 flex justify-end">
                          <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-lg">
                            <ExternalLink className="w-4 h-4" />
                            PDF ni ochish
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PDF Modal — 100% Responsive & Chiroyli */}
      <Dialog open={!!selectedPdfProduct} onOpenChange={() => setSelectedPdfProduct(null)}>
        <DialogContent
          className="max-w-[95vw] w-full max-h-[95vh] p-0 overflow-hidden rounded-2xl shadow-2xl bg-white"
          style={{ margin: 0 }}
        >
          <div className="flex flex-col h-full max-h-[95vh]">

            {/* Sarlavha */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 sm:p-6 flex items-center justify-between flex-shrink-0">
              <h2 className="text-lg sm:text-2xl font-bold truncate pr-4">
                {selectedPdfProduct?.title ||
                  (selectedPdfProduct?.pdf && decodeURIComponent(selectedPdfProduct.pdf.split('/').pop().replace('.pdf', '').replace(/_/g, ' '))) ||
                  'Katalog'}
              </h2>
            </div>

            {/* PDF ko'rish — Responsive iframe */}
            <div className="flex-1 overflow-hidden bg-gray-100">
              {selectedPdfProduct?.pdf ? (
                <iframe
                  src={selectedPdfProduct.pdf}
                  className="w-full h-full border-0"
                  title="PDF Preview"
                  style={{ minHeight: '60vh' }}
                  allowFullScreen
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 text-lg">
                  PDF fayl topilmadi
                </div>
              )}
            </div>

            {/* Tugmalar — Mobil uchun yaxshi joylashgan */}
            <div className="p-4 sm:p-6 bg-white border-t border-gray-200 flex flex-col sm:flex-row gap-3 sm:justify-between items-stretch sm:items-center">
              <button
                onClick={() => setSelectedPdfProduct(null)}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-xl transition"
              >
                Yopish
              </button>

              <a
                href={selectedPdfProduct?.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
              >
                <ExternalLink className="w-5 h-5" />
                Yangi oynada ochish
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Yangi qo'shilgan Product Cards qismi */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-20">

        {/* Filters Qismi */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col justify-start lg:flex-row gap-4">
            <div className="relative group">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-500 w-5 h-5 z-10" />
                <input
                  type="text"
                  placeholder={t('Mahsulot qidirish...', 'Поиск продуктов...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="product-search-input"
                  className="w-full lg:w-[350px] pl-12 pr-4 py-3.5 bg-white/90 rounded-xl border-2 border-transparent focus:border-blue-500 focus:outline-none transition-all duration-300 shadow-[0px_0_8px_0px_rgba(30,144,255,0.3)] relative z-5"
                />
              </div>
            </div>

            <div className="lg:w-68">
              <div className="relative group">
                <div className="relative">
                  <CustomSelect
                    value={selectedProductCategory}
                    onChange={setSelectedProductCategory}
                    options={categoryOptions}
                    placeholder={t('Barcha kategoriyalar', 'Все категории')}
                    t={t}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center" data-testid="products-count">
            <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full text-sm font-medium shadow-lg">
              {t(`${filteredProducts.length} ta mahsulot topildi`, `Найдено ${filteredProducts.length} продуктов`)}
            </div>
          </div>
        </div>

        {/* Product Cards Qismi */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product, index) => (
            <div
              key={product.id}
              data-testid={`product-card-${product.id}`}
              className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 overflow-hidden"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={product.image}
                  alt={language === 'uz' ? product.name_uz : product.name_ru}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full">
                    {language === 'uz' ? product.category_uz : product.category_ru}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                  {language === 'uz' ? product.name_uz : product.name_ru}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {language === 'uz' ? product.description_uz : product.description_ru}
                </p>
                {product.price && (
                  <div className="text-2xl font-bold text-blue-600 mb-4">
                    ${product.price.toLocaleString()}
                  </div>
                )}
                <Link
                  to={`/products/${product.id}`}
                  data-testid={`view-product-${product.id}`}
                  className="inline-flex items-center text-blue-600 font-semibold hover:text-blue-700 transition-colors group/link"
                >
                  <span>{t('Batafsil', 'Подробнее')}</span>
                  <ChevronRight className="w-5 h-5 ml-1 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-20" data-testid="no-products-message">
            <p className="text-2xl text-gray-500">
              {t('Mahsulotlar topilmadi', 'Продукты не найдены')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
