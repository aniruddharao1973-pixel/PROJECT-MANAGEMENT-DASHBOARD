// // src/pages/admin/CustomerList.jsx

// import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAdminApi } from "../../api/adminApi";
// import Swal from "sweetalert2";
// import CreateCustomerModal from "../../components/modals/CreateCustomerModal";
// import EditCustomerModal from "../../components/modals/EditCustomerModal";
// import { useBreadcrumb } from "../../context/BreadcrumbContext";
// import {
//   Plus,
//   Pencil,
//   Trash2,
//   Calendar,
//   Building2,
//   ClipboardList,
//   Search,
//   Clock,
//   Users,
//   MapPin,
//   Hash,
//   Filter,
//   Download,
//   MoreVertical,
//   Eye,
//   TrendingUp,
//   Activity,
// } from "lucide-react";
// import { toast } from "react-hot-toast";

// export default function CustomerList() {
//   const { getCustomers, deleteCompany } = useAdminApi();
//   const { setBreadcrumb } = useBreadcrumb();
//   const navigate = useNavigate();

//   const [companies, setCompanies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [editCompanyId, setEditCompanyId] = useState(null);
//   const [search, setSearch] = useState("");

//   const getCompanyId = (company) => company.company_id || company.id || null;

//   const getCompanyName = (company) =>
//     company.company_name || company.name || "Unnamed Company";

//   const loadCompanies = async () => {
//     try {
//       setLoading(true);
//       const res = await getCustomers();
//       setCompanies(Array.isArray(res.data) ? res.data : []);
//     } catch (err) {
//       console.error("Load companies error", err);
//       toast.error("Failed to load companies");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadCompanies();
//   }, []);

//   useLayoutEffect(() => {
//     setBreadcrumb([
//       { label: "Dashboard", to: "/dashboard" },
//       { label: "Companies" },
//     ]);
//   }, [setBreadcrumb]);

//   const filteredCompanies = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     if (!q) return companies;

//     return companies.filter((company) => {
//       const name = getCompanyName(company).toLowerCase();
//       const externalId = String(company.external_id || "").toLowerCase();
//       const location = String(company.location || "").toLowerCase();
//       const contactPerson = String(company.contact_person || "").toLowerCase();

//       return (
//         name.includes(q) ||
//         externalId.includes(q) ||
//         location.includes(q) ||
//         contactPerson.includes(q)
//       );
//     });
//   }, [companies, search]);

//   const handleDelete = async (company, fallbackName) => {
//     const id = getCompanyId(company);
//     const name = fallbackName || getCompanyName(company);

//     if (!id) {
//       toast.error("Missing company ID");
//       return;
//     }

//     const { value: typedName } = await Swal.fire({
//       title: "Delete Company?",
//       html: `
//         <div style="text-align:left;margin-top:16px;">
//           <p style="color:#64748b;font-size:0.9rem;margin-bottom:12px;">
//             This action cannot be undone. To confirm, type the company name:
//           </p>
//           <p style="color:#1e293b;font-weight:600;font-size:1rem;margin-bottom:8px;padding:10px;background:#f1f5f9;border-radius:8px;text-align:center;">
//             ${name}
//           </p>
//           <input
//             id="company-name-input"
//             type="text"
//             placeholder="Type company name here"
//             style="
//               width:100%;box-sizing:border-box;
//               padding:12px 14px;margin-top:8px;
//               border:2px solid #e2e8f0;border-radius:10px;
//               font-size:0.9rem;color:#1e293b;
//               outline:none;transition:all 0.2s;
//             "
//             onfocus="this.style.borderColor='#dc2626';this.style.boxShadow='0 0 0 3px rgba(220,38,38,0.1)'"
//             onblur="this.style.borderColor='#e2e8f0';this.style.boxShadow='none'"
//           />
//         </div>
//       `,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#dc2626",
//       cancelButtonColor: "#6b7280",
//       confirmButtonText: "Delete Forever",
//       cancelButtonText: "Cancel",
//       customClass: {
//         popup: "rounded-2xl shadow-xl",
//       },
//       didOpen: () => {
//         setTimeout(() => {
//           document.getElementById("company-name-input")?.focus();
//         }, 100);
//       },
//       preConfirm: () => {
//         const input = document.getElementById("company-name-input").value;
//         if (input.trim() !== name) {
//           Swal.showValidationMessage(
//             `Company name doesn't match. Please type exactly: ${name}`,
//           );
//           return false;
//         }
//         return input;
//       },
//     });

//     if (!typedName) return;

//     try {
//       await deleteCompany(id);
//       setCompanies((prev) => prev.filter((c) => getCompanyId(c) !== id));
//       toast.success("Company deleted successfully");
//       Swal.fire({
//         icon: "success",
//         title: "Company Deleted",
//         toast: true,
//         position: "top-center",
//         timer: 2200,
//         showConfirmButton: false,
//       });
//     } catch (err) {
//       console.error("Delete company error:", err);
//       Swal.fire({
//         icon: "error",
//         title: "Delete Failed",
//         text: err?.response?.data?.message || "Could not delete company",
//       });
//     }
//   };

//   const formatDateTime = (value) => {
//     if (!value) return "-";
//     const date = new Date(value);
//     if (Number.isNaN(date.getTime())) return "-";

//     return {
//       date: date.toLocaleDateString("en-US", {
//         month: "short",
//         day: "numeric",
//         year: "numeric",
//       }),
//       time: date.toLocaleTimeString("en-US", {
//         hour: "2-digit",
//         minute: "2-digit",
//       }),
//     };
//   };

//   if (loading) {
//     return (
//       <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-4">
//         <div className="text-center space-y-6">
//           <div className="relative inline-flex items-center justify-center">
//             {/* Outer glow ring */}
//             <div className="absolute w-32 h-32 rounded-full bg-gradient-to-r from-blue-400/20 to-indigo-400/20 animate-ping" />

//             {/* Spinning gradient border */}
//             <div
//               className="absolute w-28 h-28 rounded-full border-4 border-transparent bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 animate-spin"
//               style={{
//                 WebkitMaskImage:
//                   "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
//                 WebkitMaskComposite: "xor",
//                 maskComposite: "exclude",
//                 padding: "4px",
//               }}
//             />

//             {/* Center icon container */}
//             <div className="relative w-20 h-20 rounded-full bg-white shadow-2xl shadow-indigo-500/30 flex items-center justify-center">
//               <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 opacity-90" />
//               <Building2
//                 className="w-10 h-10 text-white relative z-10 animate-pulse"
//                 strokeWidth={2.5}
//               />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
//               Loading Companies
//             </h2>
//             <p className="text-sm text-gray-500 font-medium">
//               Fetching your company data...
//             </p>
//           </div>

//           {/* Loading dots */}
//           <div className="flex items-center justify-center gap-2">
//             <div
//               className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
//               style={{ animationDelay: "0ms" }}
//             />
//             <div
//               className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce"
//               style={{ animationDelay: "150ms" }}
//             />
//             <div
//               className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
//               style={{ animationDelay: "300ms" }}
//             />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="w-full min-h-full bg-gradient-to-br from-slate-50 via-white to-indigo-50/20">
//       <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
//         {/* Enhanced Header Section */}
//         <div className="space-y-6">
//           {/* Title & Action Row */}
//           <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
//             <div className="space-y-3">
//               <div className="flex items-center gap-3">
//                 <div className="relative">
//                   <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl blur-lg opacity-30" />
//                   <div className="relative p-3.5 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 rounded-2xl shadow-xl shadow-blue-500/25">
//                     <Building2
//                       className="w-6 h-6 text-white"
//                       strokeWidth={2.5}
//                     />
//                   </div>
//                 </div>
//                 <div>
//                   <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">
//                     Companies
//                   </h1>
//                   <p className="text-sm text-gray-500 font-medium mt-0.5">
//                     Manage your enterprise organizations
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               {/* <button className="hidden lg:inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-sm rounded-xl shadow-sm hover:shadow transition-all duration-200">
//                 <Download className="w-4 h-4" />
//                 Export
//               </button> */}

//               <button
//                 onClick={() => setShowCreateModal(true)}
//                 className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 active:scale-[0.98] transition-all duration-200"
//               >
//                 <Plus className="w-4.5 h-4.5" strokeWidth={2.5} />
//                 New Company
//               </button>
//             </div>
//           </div>

//           {/* Search & Filter Bar */}
//           <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
//             <div className="flex flex-col lg:flex-row lg:items-center gap-4">
//               <div className="relative flex-1">
//                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
//                 <input
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   placeholder="Search by company name, ID, location, or contact..."
//                   className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all text-sm font-medium placeholder:text-gray-400"
//                 />
//                 {search && (
//                   <button
//                     onClick={() => setSearch("")}
//                     className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg transition-colors"
//                   >
//                     <span className="text-gray-400 text-sm">✕</span>
//                   </button>
//                 )}
//               </div>

//               <div className="flex items-center gap-3">
//                 <button className="inline-flex items-center gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 font-semibold text-sm rounded-xl transition-all">
//                   <Filter className="w-4 h-4" />
//                   <span className="hidden sm:inline">Filters</span>
//                 </button>

//                 <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
//                   <Building2 className="w-4 h-4 text-indigo-600" />
//                   <span className="text-sm font-bold text-indigo-900">
//                     {filteredCompanies.length}
//                   </span>
//                   <span className="text-sm text-indigo-600 font-medium hidden sm:inline">
//                     results
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Companies List */}
//         {filteredCompanies.length === 0 ? (
//           <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-3xl border-2 border-dashed border-gray-200 p-12 sm:p-20 text-center">
//             <div className="max-w-md mx-auto space-y-6">
//               <div className="relative inline-flex">
//                 <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-3xl blur-2xl opacity-60" />
//                 <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-indigo-50 to-blue-50 rounded-3xl flex items-center justify-center border border-indigo-100 shadow-xl">
//                   <ClipboardList
//                     className="w-12 h-12 text-indigo-400"
//                     strokeWidth={2}
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <h3 className="text-2xl font-black text-gray-900">
//                   {search ? "No Matches Found" : "No Companies Yet"}
//                 </h3>
//                 <p className="text-sm text-gray-500 font-medium max-w-xs mx-auto">
//                   {search
//                     ? "Try adjusting your search terms or filters to find what you're looking for."
//                     : "Get started by creating your first company profile to manage your enterprise."}
//                 </p>
//               </div>

//               {!search && (
//                 <button
//                   onClick={() => setShowCreateModal(true)}
//                   className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
//                 >
//                   <Plus className="w-5 h-5" strokeWidth={2.5} />
//                   Create Your First Company
//                 </button>
//               )}
//             </div>
//           </div>
//         ) : (
//           <>
//             {/* Desktop Table */}
//             <div className="hidden lg:block rounded-2xl border border-gray-200 overflow-hidden shadow-lg bg-white">
//               <div className="overflow-x-auto">
//                 <table className="w-full">
//                   <thead>
//                     <tr className="bg-gradient-to-r from-gray-50 via-slate-50 to-gray-50 border-b border-gray-200">
//                       <th className="px-6 py-4 text-left">
//                         <span className="text-xs font-black text-gray-600 uppercase tracking-wider flex items-center gap-2">
//                           <Building2 className="w-4 h-4 text-gray-400" />
//                           Company Details
//                         </span>
//                       </th>
//                       <th className="px-6 py-4 text-left">
//                         <span className="text-xs font-black text-gray-600 uppercase tracking-wider flex items-center gap-2">
//                           <Users className="w-4 h-4 text-gray-400" />
//                           Contact Info
//                         </span>
//                       </th>
//                       <th className="px-6 py-4 text-left">
//                         <span className="text-xs font-black text-gray-600 uppercase tracking-wider flex items-center gap-2">
//                           <MapPin className="w-4 h-4 text-gray-400" />
//                           Location
//                         </span>
//                       </th>
//                       <th className="px-6 py-4 text-left">
//                         <span className="text-xs font-black text-gray-600 uppercase tracking-wider flex items-center gap-2">
//                           <Calendar className="w-4 h-4 text-gray-400" />
//                           Created
//                         </span>
//                       </th>
//                       <th className="px-6 py-4 text-right">
//                         <span className="text-xs font-black text-gray-600 uppercase tracking-wider">
//                           Actions
//                         </span>
//                       </th>
//                     </tr>
//                   </thead>

//                   <tbody className="divide-y divide-gray-100 bg-white">
//                     {filteredCompanies.map((company, index) => {
//                       const id = getCompanyId(company);
//                       const name = getCompanyName(company);
//                       const contactPerson = company.contact_person || "-";
//                       const location = company.location || "-";
//                       const created = formatDateTime(
//                         company.created_at || company.register_date,
//                       );

//                       return (
//                         <tr
//                           key={id || index}
//                           className="group hover:bg-gradient-to-r hover:from-blue-50/50 hover:via-indigo-50/30 hover:to-violet-50/20 transition-all duration-200"
//                         >
//                           <td className="px-6 py-5">
//                             <div
//                               onClick={() =>
//                                 id && navigate(`/admin/company/${id}`)
//                               }
//                               className={`flex items-center gap-4 ${
//                                 id ? "cursor-pointer" : ""
//                               }`}
//                             >
//                               <div className="relative flex-shrink-0">
//                                 <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-base shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform">
//                                   {name.charAt(0).toUpperCase()}
//                                 </div>
//                                 <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white shadow-sm" />
//                               </div>
//                               <div className="min-w-0">
//                                 <h3 className="font-bold text-gray-900 text-base group-hover:text-indigo-600 transition-colors truncate">
//                                   {name}
//                                 </h3>
//                                 <div className="flex items-center gap-2 mt-1">
//                                   <Hash className="w-3 h-3 text-gray-400" />
//                                   <span className="text-xs text-gray-500 font-medium">
//                                     {company.external_id || "No ID"}
//                                   </span>
//                                 </div>
//                               </div>
//                             </div>
//                           </td>

//                           <td className="px-6 py-5">
//                             <div className="space-y-1">
//                               <p className="text-sm font-semibold text-gray-900">
//                                 {contactPerson}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 Primary Contact
//                               </p>
//                             </div>
//                           </td>

//                           <td className="px-6 py-5">
//                             <div className="flex items-center gap-2">
//                               <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
//                               <span className="text-sm text-gray-700 font-medium truncate">
//                                 {location}
//                               </span>
//                             </div>
//                           </td>

//                           <td className="px-6 py-5">
//                             <div className="space-y-1">
//                               <div className="flex items-center gap-2">
//                                 <Calendar className="w-3.5 h-3.5 text-gray-400" />
//                                 <span className="text-sm font-medium text-gray-700">
//                                   {created.date}
//                                 </span>
//                               </div>
//                               <div className="flex items-center gap-2">
//                                 <Clock className="w-3.5 h-3.5 text-gray-400" />
//                                 <span className="text-xs text-gray-500">
//                                   {created.time}
//                                 </span>
//                               </div>
//                             </div>
//                           </td>

//                           <td className="px-6 py-5">
//                             <div className="flex items-center justify-end gap-2">
//                               <button
//                                 onClick={() =>
//                                   id && navigate(`/admin/company/${id}`)
//                                 }
//                                 disabled={!id}
//                                 className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed group/btn"
//                                 title="View Details"
//                               >
//                                 <Eye className="w-4.5 h-4.5" />
//                               </button>

//                               <button
//                                 onClick={() => setEditCompanyId(id)}
//                                 disabled={!id}
//                                 className="p-2.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all duration-200 hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed"
//                                 title="Edit"
//                               >
//                                 <Pencil className="w-4.5 h-4.5" />
//                               </button>

//                               <button
//                                 onClick={() => handleDelete(company, name)}
//                                 disabled={!id}
//                                 className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed"
//                                 title="Delete"
//                               >
//                                 <Trash2 className="w-4.5 h-4.5" />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>

//               {/* Table Footer */}
//               <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-t border-gray-200">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center gap-2 text-sm text-gray-600">
//                     <Building2 className="w-4 h-4 text-gray-400" />
//                     Showing{" "}
//                     <span className="font-bold text-gray-900">
//                       {filteredCompanies.length}
//                     </span>{" "}
//                     of{" "}
//                     <span className="font-bold text-gray-900">
//                       {companies.length}
//                     </span>{" "}
//                     companies
//                   </div>

//                   <div className="text-xs text-gray-500 font-medium">
//                     Last updated: {new Date().toLocaleTimeString()}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Mobile Cards */}
//             <div className="lg:hidden space-y-4">
//               {filteredCompanies.map((company, index) => {
//                 const id = getCompanyId(company);
//                 const name = getCompanyName(company);
//                 const contactPerson = company.contact_person || "-";
//                 const location = company.location || "-";
//                 const created = formatDateTime(
//                   company.created_at || company.register_date,
//                 );

//                 return (
//                   <div
//                     key={id || index}
//                     className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
//                   >
//                     <div className="p-5">
//                       <div className="flex items-start gap-4">
//                         <div className="relative flex-shrink-0">
//                           <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-500/30">
//                             {name.charAt(0).toUpperCase()}
//                           </div>
//                           <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white" />
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <h3 className="font-bold text-gray-900 text-base truncate">
//                             {name}
//                           </h3>
//                           <div className="flex items-center gap-1.5 mt-1">
//                             <Hash className="w-3 h-3 text-gray-400" />
//                             <span className="text-xs text-gray-500 font-medium">
//                               {company.external_id || "No ID"}
//                             </span>
//                           </div>
//                         </div>

//                         <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
//                           <MoreVertical className="w-5 h-5 text-gray-400" />
//                         </button>
//                       </div>

//                       <div className="mt-4 space-y-3">
//                         <div className="flex items-center gap-2.5 text-sm">
//                           <div className="p-2 bg-blue-50 rounded-lg">
//                             <Users className="w-4 h-4 text-blue-600" />
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <p className="text-xs text-gray-500 font-medium">
//                               Contact Person
//                             </p>
//                             <p className="text-sm font-semibold text-gray-900 truncate">
//                               {contactPerson}
//                             </p>
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2.5 text-sm">
//                           <div className="p-2 bg-violet-50 rounded-lg">
//                             <MapPin className="w-4 h-4 text-violet-600" />
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <p className="text-xs text-gray-500 font-medium">
//                               Location
//                             </p>
//                             <p className="text-sm font-semibold text-gray-900 truncate">
//                               {location}
//                             </p>
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2.5 text-sm">
//                           <div className="p-2 bg-emerald-50 rounded-lg">
//                             <Calendar className="w-4 h-4 text-emerald-600" />
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <p className="text-xs text-gray-500 font-medium">
//                               Created
//                             </p>
//                             <p className="text-sm font-semibold text-gray-900">
//                               {created.date} • {created.time}
//                             </p>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="flex border-t border-gray-100 divide-x divide-gray-100">
//                       <button
//                         onClick={() => id && navigate(`/admin/company/${id}`)}
//                         disabled={!id}
//                         className="flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
//                       >
//                         <Eye className="w-4 h-4" />
//                         View
//                       </button>
//                       <button
//                         onClick={() => setEditCompanyId(id)}
//                         disabled={!id}
//                         className="flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
//                       >
//                         <Pencil className="w-4 h-4" />
//                         Edit
//                       </button>
//                       <button
//                         onClick={() => handleDelete(company, name)}
//                         disabled={!id}
//                         className="flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
//                       >
//                         <Trash2 className="w-4 h-4" />
//                         Delete
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </>
//         )}
//       </div>

//       <CreateCustomerModal
//         open={showCreateModal}
//         onClose={() => setShowCreateModal(false)}
//         onSuccess={loadCompanies}
//       />

//       <EditCustomerModal
//         open={!!editCompanyId}
//         companyId={editCompanyId}
//         onClose={() => setEditCompanyId(null)}
//         onSuccess={loadCompanies}
//       />
//     </div>
//   );
// }

import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import { useAdminApi } from "../../api/adminApi";

import Swal from "sweetalert2";

import CreateCustomerModal from "../../components/modals/CreateCustomerModal";

import EditCustomerModal from "../../components/modals/EditCustomerModal";

import { useBreadcrumb } from "../../context/BreadcrumbContext";

import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Building2,
  ClipboardList,
  Search,
  Clock,
  Users,
  MapPin,
  Hash,
  Filter,
  Eye,
  Activity,
  Loader2,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import { toast } from "react-hot-toast";

export default function CustomerList() {
  const { getCustomers, deleteCompany } = useAdminApi();

  const { setBreadcrumb } = useBreadcrumb();

  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [editCompanyId, setEditCompanyId] = useState(null);

  const [search, setSearch] = useState("");

  // ================= HELPERS =================
  const getCompanyId = (company) => company.company_id || company.id || null;

  const getCompanyName = (company) =>
    company.company_name || company.name || "Unnamed Company";

  // ================= LOAD =================
  const loadCompanies = async () => {
    try {
      setLoading(true);

      const res = await getCustomers();

      setCompanies(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Load companies error", err);

      toast.error("Failed to load companies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  // ================= BREADCRUMB =================
  useLayoutEffect(() => {
    setBreadcrumb([
      {
        label: "Dashboard",
        to: "/dashboard",
      },
      { label: "Companies" },
    ]);
  }, [setBreadcrumb]);

  // ================= FILTER =================
  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return companies;

    return companies.filter((company) => {
      const name = getCompanyName(company).toLowerCase();

      const externalId = String(company.external_id || "").toLowerCase();

      const location = String(company.location || "").toLowerCase();

      const contactPerson = String(company.contact_person || "").toLowerCase();

      return (
        name.includes(q) ||
        externalId.includes(q) ||
        location.includes(q) ||
        contactPerson.includes(q)
      );
    });
  }, [companies, search]);

  // ================= DELETE =================
  const handleDelete = async (company, fallbackName) => {
    const id = getCompanyId(company);

    const name = fallbackName || getCompanyName(company);

    if (!id) {
      toast.error("Missing company ID");

      return;
    }

    const { value: typedName } = await Swal.fire({
      title: "Delete Company?",
      html: `
          <div class="mt-3">
            <div style="
              padding:14px;
              border-radius:16px;
              background:#fef2f2;
              color:#b91c1c;
              font-weight:600;
              font-size:14px;
            ">
              ${name}
            </div>

            <p style="
              margin-top:14px;
              color:#64748b;
              font-size:13px;
            ">
              This action cannot be undone. Type the company name to continue.
            </p>

            <input
              id="company-name-input"
              type="text"
              placeholder="Type company name"
              style="
                width:100%;
                box-sizing:border-box;
                padding:12px 14px;
                margin-top:12px;
                border:1px solid #e2e8f0;
                border-radius:14px;
                font-size:14px;
                outline:none;
              "
            />
          </div>
        `,
      icon: "warning",
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: "Delete Forever",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        popup: "rounded-3xl shadow-2xl p-6",
        actions: "flex gap-3 mt-5",
        confirmButton: `
            bg-red-600 hover:bg-red-700
            text-white font-semibold
            px-5 py-2.5 rounded-xl transition
          `,
        cancelButton: `
            bg-slate-100 hover:bg-slate-200
            text-slate-700 font-semibold
            px-5 py-2.5 rounded-xl transition
          `,
      },
      didOpen: () => {
        setTimeout(() => {
          document.getElementById("company-name-input")?.focus();
        }, 100);
      },
      preConfirm: () => {
        const input = document.getElementById("company-name-input").value;

        if (input.trim() !== name) {
          Swal.showValidationMessage(`Please type exactly: ${name}`);

          return false;
        }

        return input;
      },
    });

    if (!typedName) return;

    try {
      await deleteCompany(id);

      setCompanies((prev) => prev.filter((c) => getCompanyId(c) !== id));

      toast.success("Company deleted successfully");

      Swal.fire({
        icon: "success",
        title: "Company Deleted",
        toast: true,
        position: "top-center",
        timer: 2200,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("Delete company error:", err);

      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: err?.response?.data?.message || "Could not delete company",
      });
    }
  };

  // ================= DATE =================
  const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),

      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="flex flex-col items-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-2xl">
            <Building2 className="h-12 w-12 text-white" />
          </div>

          <div className="mt-6 flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />

            <span className="text-sm font-medium text-slate-600">
              Loading companies...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-6">
        {/* ================= HERO ================= */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {/* Accent */}
          <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

          <div className="p-6 md:p-8">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              {/* Left */}
              <div className="flex items-start gap-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 shadow-xl shadow-indigo-500/20">
                  <Building2 className="h-10 w-10 text-white" />
                </div>

                <div>
                  {/* <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Enterprise Workspace
                  </div> */}

                  <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                    Companies
                  </h1>

                  <p className="mt-2 text-sm text-slate-500">
                    Manage organizations, customer profiles, and enterprise
                    accounts
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="flex-shrink-0">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="
                    inline-flex
                    items-center
                    justify-center
                    gap-2
                    rounded-2xl
                    bg-gradient-to-r
                    from-blue-600
                    via-indigo-600
                    to-violet-600
                    px-6
                    py-3.5
                    text-sm
                    font-semibold
                    text-white
                    shadow-xl
                    shadow-indigo-500/20
                    transition-all
                    hover:-translate-y-0.5
                    hover:shadow-2xl
                  "
                >
                  <Plus className="h-5 w-5" />
                  New Company
                </button>
              </div>
            </div>

            {/* Stats */}
            
          </div>
        </div>

        {/* ================= TOOLBAR ================= */}
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            {/* Left */}
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <ClipboardList className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Company Directory
                </h2>

                <p className="text-sm text-slate-500">
                  Browse and manage enterprise customers
                </p>
              </div>
            </div>

            {/* Right */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search */}
              <div className="relative min-w-[280px]">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search companies..."
                  className="
                    h-12
                    w-full
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    pl-11
                    pr-4
                    text-sm
                    outline-none
                    transition-all
                    focus:border-indigo-400
                    focus:ring-4
                    focus:ring-indigo-100
                  "
                />
              </div>

              {/* Results */}
              <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3">
                <Building2 className="h-4 w-4 text-indigo-600" />

                <span className="text-sm font-semibold text-slate-700">
                  {filteredCompanies.length} Results
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= EMPTY ================= */}
        {filteredCompanies.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
              <ClipboardList className="h-12 w-12 text-slate-400" />
            </div>

            <h3 className="mt-6 text-2xl font-bold text-slate-900">
              {search ? "No Matches Found" : "No Companies Yet"}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              {search
                ? "Try adjusting your search terms."
                : "Create your first company profile to start managing enterprise customers."}
            </p>

            {!search && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="
                  mt-8
                  inline-flex
                  items-center
                  gap-2
                  rounded-2xl
                  bg-gradient-to-r
                  from-blue-600
                  to-indigo-600
                  px-6
                  py-3
                  text-sm
                  font-semibold
                  text-white
                  shadow-lg
                  shadow-indigo-500/20
                  transition-all
                  hover:-translate-y-0.5
                  hover:shadow-xl
                "
              >
                <Plus className="h-5 w-5" />
                Create First Company
              </button>
            )}
          </div>
        ) : (
          <>
            {/* ================= DESKTOP TABLE ================= */}
            <div className="hidden overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Company
                      </th>

                      <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Contact
                      </th>

                      <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Location
                      </th>

                      <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Created
                      </th>

                      <th className="px-6 py-5 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredCompanies.map((company, index) => {
                      const id = getCompanyId(company);

                      const name = getCompanyName(company);

                      const contactPerson = company.contact_person || "-";

                      const location = company.location || "-";

                      const created = formatDateTime(
                        company.created_at || company.register_date,
                      );

                      return (
                        <tr
                          key={id || index}
                          className="
                              group
                              transition-all
                              duration-200
                              hover:bg-slate-50
                            "
                        >
                          {/* Company */}
                          <td className="px-6 py-5">
                            <div
                              onClick={() =>
                                id && navigate(`/admin/company/${id}`)
                              }
                              className={`
                                  flex
                                  items-center
                                  gap-4
                                  ${id ? "cursor-pointer" : ""}
                                `}
                            >
                              <div className="relative flex-shrink-0">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-lg font-black text-white shadow-lg shadow-indigo-500/20">
                                  {name.charAt(0).toUpperCase()}
                                </div>

                                <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-400 shadow-sm" />
                              </div>

                              <div className="min-w-0">
                                <h3 className="truncate text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                                  {name}
                                </h3>

                                <div className="mt-1 flex items-center gap-2">
                                  <Hash className="h-3 w-3 text-slate-400" />

                                  <span className="text-xs font-medium text-slate-500">
                                    {company.external_id || "No ID"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Contact */}
                          <td className="px-6 py-5">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {contactPerson}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Primary Contact
                              </p>
                            </div>
                          </td>

                          {/* Location */}
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 flex-shrink-0 text-slate-400" />

                              <span className="truncate text-sm font-medium text-slate-700">
                                {location}
                              </span>
                            </div>
                          </td>

                          {/* Created */}
                          <td className="px-6 py-5">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 text-slate-400" />

                                <span className="text-sm font-medium text-slate-700">
                                  {created.date}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5 text-slate-400" />

                                <span className="text-xs text-slate-500">
                                  {created.time}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-5">
                            <div className="flex items-center justify-end gap-2">
                              {/* View */}
                              <button
                                onClick={() =>
                                  id && navigate(`/admin/company/${id}`)
                                }
                                disabled={!id}
                                className="
                                    rounded-xl
                                    p-2.5
                                    text-slate-400
                                    transition-all
                                    hover:bg-blue-50
                                    hover:text-blue-600
                                  "
                              >
                                <Eye className="h-4.5 w-4.5" />
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => setEditCompanyId(id)}
                                disabled={!id}
                                className="
                                    rounded-xl
                                    p-2.5
                                    text-slate-400
                                    transition-all
                                    hover:bg-amber-50
                                    hover:text-amber-600
                                  "
                              >
                                <Pencil className="h-4.5 w-4.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDelete(company, name)}
                                disabled={!id}
                                className="
                                    rounded-xl
                                    p-2.5
                                    text-slate-400
                                    transition-all
                                    hover:bg-red-50
                                    hover:text-red-600
                                  "
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {filteredCompanies.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">
                    {companies.length}
                  </span>{" "}
                  companies
                </div>

                <div className="text-xs font-medium text-slate-500">
                  Last updated: {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>

            {/* ================= MOBILE ================= */}
            <div className="space-y-4 lg:hidden">
              {filteredCompanies.map((company, index) => {
                const id = getCompanyId(company);

                const name = getCompanyName(company);

                const contactPerson = company.contact_person || "-";

                const location = company.location || "-";

                const created = formatDateTime(
                  company.created_at || company.register_date,
                );

                return (
                  <div
                    key={id || index}
                    className="
                        overflow-hidden
                        rounded-3xl
                        border
                        border-slate-200
                        bg-white
                        shadow-sm
                      "
                  >
                    <div className="p-5">
                      {/* Top */}
                      <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-lg font-black text-white shadow-lg shadow-indigo-500/20">
                            {name.charAt(0).toUpperCase()}
                          </div>

                          <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-400" />
                        </div>

                        {/* Content */}
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-lg font-bold text-slate-900">
                            {name}
                          </h3>

                          <div className="mt-1 flex items-center gap-1.5">
                            <Hash className="h-3 w-3 text-slate-400" />

                            <span className="text-xs font-medium text-slate-500">
                              {company.external_id || "No ID"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="mt-5 space-y-3">
                        {/* Contact */}
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-blue-50 p-2">
                            <Users className="h-4 w-4 text-blue-600" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-500">
                              Contact Person
                            </p>

                            <p className="truncate text-sm font-semibold text-slate-900">
                              {contactPerson}
                            </p>
                          </div>
                        </div>

                        {/* Location */}
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-violet-50 p-2">
                            <MapPin className="h-4 w-4 text-violet-600" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-500">
                              Location
                            </p>

                            <p className="truncate text-sm font-semibold text-slate-900">
                              {location}
                            </p>
                          </div>
                        </div>

                        {/* Created */}
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-emerald-50 p-2">
                            <Calendar className="h-4 w-4 text-emerald-600" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-500">
                              Created
                            </p>

                            <p className="text-sm font-semibold text-slate-900">
                              {created.date} • {created.time}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100">
                      {/* View */}
                      <button
                        onClick={() => id && navigate(`/admin/company/${id}`)}
                        disabled={!id}
                        className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            py-4
                            text-sm
                            font-semibold
                            text-blue-600
                            transition-all
                            hover:bg-blue-50
                          "
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => setEditCompanyId(id)}
                        disabled={!id}
                        className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            py-4
                            text-sm
                            font-semibold
                            text-amber-600
                            transition-all
                            hover:bg-amber-50
                          "
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(company, name)}
                        disabled={!id}
                        className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            py-4
                            text-sm
                            font-semibold
                            text-red-600
                            transition-all
                            hover:bg-red-50
                          "
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            {filteredCompanies.length > 0 && (
              <div className="flex justify-center pt-2">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                  <Sparkles className="h-4 w-4 text-indigo-500" />

                  <span className="text-sm text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-indigo-600">
                      {filteredCompanies.length}
                    </span>{" "}
                    companies
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= MODALS ================= */}

        <CreateCustomerModal
          open={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={loadCompanies}
        />

        <EditCustomerModal
          open={!!editCompanyId}
          companyId={editCompanyId}
          onClose={() => setEditCompanyId(null)}
          onSuccess={loadCompanies}
        />
      </div>
    </div>
  );
}
