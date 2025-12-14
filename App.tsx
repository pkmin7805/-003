import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Sparkles, 
  Printer, 
  CheckCircle,
  Settings,
  Key,
  PenTool,
  Eye,
} from 'lucide-react';
import { ApplicationForm, ApplicationType } from './types';
import { INITIAL_FORM } from './constants';
import { refinePurpose } from './services/geminiService';
import { Input } from './components/Input';
import { Tooltip } from './components/Tooltip';
import { ApiKeyModal } from './components/ApiKeyModal';
import { getApiKey } from './utils/apiKeyStorage';

const App: React.FC = () => {
  const [formData, setFormData] = useState<ApplicationForm>(INITIAL_FORM);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  
  // 'landing' | 'workspace'
  const [currentView, setCurrentView] = useState<'landing' | 'workspace'>('landing');
  // 'form' | 'preview'
  const [activeTab, setActiveTab] = useState<'form' | 'preview'>('form');
  
  const [refiningPurpose, setRefiningPurpose] = useState(false);

  // Auto-calculate sums whenever detailed areas change
  useEffect(() => {
    const calculateTotals = () => {
        const { promotionArea, protectionArea, outsideArea } = formData.landUsage;
        
        const sumSection = (section: typeof promotionArea) => 
            (Number(section.paddy) || 0) + (Number(section.field) || 0) + (Number(section.facility) || 0);

        const promoSum = sumSection(promotionArea);
        const protectSum = sumSection(protectionArea);
        const outsideSum = sumSection(outsideArea);
        const grandTotal = promoSum + protectSum + outsideSum;

        setFormData(prev => ({
            ...prev,
            landUsage: {
                ...prev.landUsage,
            },
            project: {
                ...prev.project,
                totalArea: grandTotal,
                promotionAreaTotal: promoSum
            }
        }));
    };
    calculateTotals();
  }, [
    formData.landUsage.promotionArea, 
    formData.landUsage.protectionArea, 
    formData.landUsage.outsideArea,
  ]);

  const handleStart = () => {
    setActiveTab('form');
    setCurrentView('workspace');
  };

  const handleRefinePurpose = async () => {
    if (!formData.project.purpose) return;

    const apiKey = getApiKey();
    if (!apiKey) {
        setShowApiKeyModal(true);
        alert('AI 기능을 사용하려면 API 키 설정이 필요합니다.');
        return;
    }

    setRefiningPurpose(true);
    try {
        const betterPurpose = await refinePurpose(formData.project.purpose, JSON.stringify(formData.landUsage), apiKey);
        setFormData(prev => ({
            ...prev,
            project: { ...prev.project, purpose: betterPurpose }
        }));
    } catch (e) {
        console.error(e);
        alert('문장 다듬기에 실패했습니다. API 키를 확인해주세요.');
    } finally {
        setRefiningPurpose(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const updateNestedState = (category: keyof ApplicationForm, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...prev[category] as any,
        [field]: value
      }
    }));
  };

  const updateAreaState = (zone: 'promotionArea' | 'protectionArea' | 'outsideArea', type: 'paddy' | 'field' | 'facility', value: string) => {
    const numValue = parseFloat(value) || 0;
    setFormData(prev => ({
      ...prev,
      landUsage: {
        ...prev.landUsage,
        [zone]: {
          ...prev.landUsage[zone],
          [type]: numValue
        }
      }
    }));
  };

  const renderLandingPage = () => (
    <div className="max-w-4xl mx-auto pt-10 sm:pt-20 pb-12 px-4 sm:px-6 lg:px-8 text-center animate-in fade-in zoom-in duration-500">
        <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-16 border border-gray-100 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-green-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

            <div className="relative z-10">
                <div className="flex justify-center mb-8">
                    <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-5 rounded-2xl shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                        <FileText className="h-14 w-14 text-white" />
                    </div>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight mb-6 leading-tight">
                    농지 타용도 일시사용<br className="hidden sm:block" /> 허가 신청 도우미
                </h1>
                <p className="text-lg sm:text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                    복잡한 농지 관련 서류, 이제 쉽고 빠르게 작성하세요.<br />
                    꼼꼼한 <strong>직접 작성</strong>과 <strong>실시간 미리보기</strong>를 지원합니다.
                </p>

                <div className="flex justify-center">
                    <button
                        onClick={handleStart}
                        className="group relative flex flex-col items-center p-8 bg-white border-2 border-indigo-100 hover:border-indigo-500 rounded-2xl transition-all hover:shadow-xl hover:-translate-y-1 text-center w-full sm:w-80"
                    >
                        <div className="bg-indigo-50 p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform ring-1 ring-indigo-200">
                            <PenTool className="w-8 h-8 text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">신청서 작성 시작하기</h3>
                        <p className="text-sm text-gray-600">
                            빈 양식에 차근차근<br/>직접 입력하여 작성해요.
                        </p>
                    </button>
                </div>
            </div>
        </div>
        
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-gray-500 text-sm font-medium">
             <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                <CheckCircle className="w-6 h-6 mb-2 text-green-500" />
                <span>농지법 법령 준수 서식</span>
             </div>
             <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                <Eye className="w-6 h-6 mb-2 text-blue-500" />
                <span>실시간 미리보기 제공</span>
             </div>
             <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                <Key className="w-6 h-6 mb-2 text-orange-500" />
                <span>개인정보 안전 저장</span>
             </div>
        </div>
    </div>
  );

  const renderFormContent = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Section 1: Application Type */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2 flex items-center">
            신청 구분
            <Tooltip content="최초 신청이면 '허가', 기존 허가 사항 변경 시 '변경허가'를 선택하세요." />
          </h2>
          <div className="flex space-x-6">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                  type="radio" 
                  name="appType" 
                  className="w-4 h-4 text-green-600 focus:ring-green-500"
                  checked={formData.type === ApplicationType.PERMISSION}
                  onChange={() => setFormData(prev => ({ ...prev, type: ApplicationType.PERMISSION }))}
              />
              <span>허가 신청</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                  type="radio" 
                  name="appType" 
                  className="w-4 h-4 text-green-600 focus:ring-green-500"
                  checked={formData.type === ApplicationType.CHANGE_PERMISSION}
                  onChange={() => setFormData(prev => ({ ...prev, type: ApplicationType.CHANGE_PERMISSION }))}
              />
              <span>변경허가 신청</span>
            </label>
          </div>
      </section>

      {/* Section 2: Applicant Info */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">신청인 정보</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input 
              label="성명 (명칭)" 
              value={formData.applicant.name} 
              onChange={(e) => updateNestedState('applicant', 'name', e.target.value)} 
              placeholder="예: 홍길동 (법인명)"
              tooltip="개인은 실명, 법인은 등기부상 명칭을 기재하세요."
          />
          <Input 
              label="주민(법인)등록번호" 
              value={formData.applicant.idNumber} 
              onChange={(e) => updateNestedState('applicant', 'idNumber', e.target.value)}
              placeholder="예: 800101-1234567 (법인등록번호)" 
              tooltip="법인의 경우 법인등록번호를 기재하세요."
          />
          <Input 
              label="주소" 
              className="md:col-span-2" 
              value={formData.applicant.address} 
              onChange={(e) => updateNestedState('applicant', 'address', e.target.value)} 
              placeholder="예: 경기도 김포시 고촌읍 신곡리 123"
              tooltip="주민등록상 주소(법인은 소재지)를 기재하세요."
          />
          <Input 
              label="전화번호" 
              value={formData.applicant.phone} 
              onChange={(e) => updateNestedState('applicant', 'phone', e.target.value)} 
              placeholder="예: 010-1234-5678"
          />
        </div>
      </section>

      {/* Section 3: Land Info */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">대상 농지 내역</h2>
        <div className="space-y-6">
          <Input 
              label="농지 소재지 (대표 주소)" 
              value={formData.landUsage.location} 
              onChange={(e) => updateNestedState('landUsage', 'location', e.target.value)} 
              placeholder="예: 경기도 김포시 고촌읍 신곡리 100번지 외 2필지"
              tooltip="신청하려는 농지의 지번 주소입니다. 필지가 여러 개인 경우 '외 X필지'로 표기 가능합니다."
          />
          
          <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-gray-500 border rounded-lg">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                      <tr>
                          <th className="px-4 py-3 border">구분</th>
                          <th className="px-4 py-3 border">계 (㎡)</th>
                          <th className="px-4 py-3 border">
                              <div className="flex items-center">
                                  답 (㎡)
                                  <Tooltip content="논. 물을 상시적으로 이용하여 식물을 재배하는 토지" />
                              </div>
                          </th>
                          <th className="px-4 py-3 border">
                              <div className="flex items-center">
                                  전 (㎡)
                                  <Tooltip content="밭. 물을 상시적으로 이용하지 않고 식물을 재배하는 토지" />
                              </div>
                          </th>
                          <th className="px-4 py-3 border">
                              <div className="flex items-center">
                                  농지개량<br/>시설부지 (㎡)
                                  <Tooltip content="유지, 양/배수 시설, 농로 등 농지 이용에 필요한 시설이 있는 부지" position="left" />
                              </div>
                          </th>
                      </tr>
                  </thead>
                  <tbody>
                      <tr className="bg-white border-b hover:bg-gray-50">
                          <th className="px-4 py-3 font-medium text-gray-900 border bg-gray-50">
                              <div className="flex items-center">
                                  농업진흥구역
                                  <Tooltip content="농지가 집단화되어 있어 농업 목적으로만 이용해야 하는 구역 (절대농지)" />
                              </div>
                          </th>
                          <td className="px-4 py-3 border bg-gray-50">{(formData.landUsage.promotionArea.paddy + formData.landUsage.promotionArea.field + formData.landUsage.promotionArea.facility) || 0}</td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.promotionArea.paddy || ''}
                                  onChange={(e) => updateAreaState('promotionArea', 'paddy', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.promotionArea.field || ''}
                                  onChange={(e) => updateAreaState('promotionArea', 'field', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.promotionArea.facility || ''}
                                  onChange={(e) => updateAreaState('promotionArea', 'facility', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                      </tr>
                      <tr className="bg-white border-b hover:bg-gray-50">
                          <th className="px-4 py-3 font-medium text-gray-900 border bg-gray-50">
                              <div className="flex items-center">
                                  농업보호구역
                                  <Tooltip content="농업진흥구역의 용수원 확보 등 농업 환경 보호가 필요한 구역" />
                              </div>
                          </th>
                          <td className="px-4 py-3 border bg-gray-50">{(formData.landUsage.protectionArea.paddy + formData.landUsage.protectionArea.field + formData.landUsage.protectionArea.facility) || 0}</td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.protectionArea.paddy || ''}
                                  onChange={(e) => updateAreaState('protectionArea', 'paddy', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.protectionArea.field || ''}
                                  onChange={(e) => updateAreaState('protectionArea', 'field', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.protectionArea.facility || ''}
                                  onChange={(e) => updateAreaState('protectionArea', 'facility', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                      </tr>
                      <tr className="bg-white border-b hover:bg-gray-50">
                          <th className="px-4 py-3 font-medium text-gray-900 border bg-gray-50">
                              <div className="flex items-center">
                                  농업진흥지역 밖
                                  <Tooltip content="농업진흥지역(진흥/보호구역)에 속하지 않는 일반 농지" />
                              </div>
                          </th>
                          <td className="px-4 py-3 border bg-gray-50">{(formData.landUsage.outsideArea.paddy + formData.landUsage.outsideArea.field + formData.landUsage.outsideArea.facility) || 0}</td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.outsideArea.paddy || ''}
                                  onChange={(e) => updateAreaState('outsideArea', 'paddy', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.outsideArea.field || ''}
                                  onChange={(e) => updateAreaState('outsideArea', 'field', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                          <td className="px-4 py-3 border p-0">
                              <input type="number" className="w-full h-full p-2 bg-transparent focus:outline-none focus:bg-blue-50" 
                                  value={formData.landUsage.outsideArea.facility || ''}
                                  onChange={(e) => updateAreaState('outsideArea', 'facility', e.target.value)}
                                  placeholder="0"
                              />
                          </td>
                      </tr>
                  </tbody>
                  <tfoot className="bg-gray-100 font-semibold">
                      <tr>
                          <td className="px-4 py-3 border text-center">총계</td>
                          <td className="px-4 py-3 border text-blue-600">{formData.project.totalArea}</td>
                          <td colSpan={3} className="px-4 py-3 border text-right text-xs text-gray-500">자동 계산됩니다</td>
                      </tr>
                  </tfoot>
              </table>
          </div>
        </div>
      </section>

       {/* Section 4: Project Details */}
       <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">사업 계획</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 grid grid-cols-2 gap-4">
              <Input 
                  label="사용기간 (시작)" 
                  type="date"
                  value={formData.project.startDate} 
                  onChange={(e) => updateNestedState('project', 'startDate', e.target.value)} 
              />
              <Input 
                  label="사용기간 (종료)" 
                  type="date"
                  value={formData.project.endDate} 
                  onChange={(e) => updateNestedState('project', 'endDate', e.target.value)} 
              />
          </div>
          
          <div className="md:col-span-2">
              <div className="flex justify-between items-end mb-1">
                  <label className="text-sm font-medium text-gray-700 flex items-center">
                    타용도 일시 사용 목적
                    <Tooltip content="농지를 농업 이외의 목적으로 일시적으로 사용하려는 구체적인 사유입니다." />
                  </label>
                  <button 
                      onClick={handleRefinePurpose}
                      disabled={!formData.project.purpose || refiningPurpose}
                      className="text-xs flex items-center text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                  >
                      <Sparkles className="w-3 h-3 mr-1" />
                      {refiningPurpose ? '다듬는 중...' : 'AI로 문장 다듬기'}
                  </button>
              </div>
              <textarea
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  rows={3}
                  value={formData.project.purpose}
                  onChange={(e) => updateNestedState('project', 'purpose', e.target.value)}
                  placeholder="예: 농수산물 간이 집하장 설치를 위한 부지 조성 (구체적으로 기재)"
              />
              <p className="mt-1 text-xs text-gray-500">구체적이고 명확한 사유를 기재하세요.</p>
          </div>
        </div>
      </section>
    </div>
  );

  const renderPreviewContent = () => (
    <div className="bg-white shadow-lg p-8 sm:p-12 min-h-[1123px] w-full max-w-[794px] mx-auto text-black border border-gray-200 print-content overflow-hidden">
      {/* Form Header */}
      <div className="text-center mb-8 border-b-2 border-black pb-4">
         <p className="text-xs text-left mb-1">■ 농지법 시행규칙 [별지 제25호서식]</p>
         <h1 className="text-2xl font-bold tracking-widest mt-6">
             농지의 타용도일시사용 [ {formData.type === ApplicationType.PERMISSION ? 'V' : ' '} ] 허가 [ {formData.type === ApplicationType.CHANGE_PERMISSION ? 'V' : ' '} ] 변경허가 신청서
         </h1>
      </div>

      {/* Table Structure mimicking the PDF */}
      <div className="border-t-2 border-b border-black text-sm">
          
          {/* Applicant Row */}
          <div className="flex border-b border-black">
              <div className="w-24 bg-gray-50 flex items-center justify-center font-bold border-r border-black p-2">신청인</div>
              <div className="flex-1">
                  <div className="flex border-b border-gray-300">
                      <div className="w-24 p-2 border-r border-gray-300">성명(명칭)</div>
                      <div className="flex-1 p-2">{formData.applicant.name}</div>
                      <div className="w-32 p-2 border-l border-r border-gray-300">주민등록번호</div>
                      <div className="w-40 p-2">{formData.applicant.idNumber}</div>
                  </div>
                  <div className="flex">
                      <div className="w-24 p-2 border-r border-gray-300">주소</div>
                      <div className="flex-1 p-2">{formData.applicant.address}</div>
                  </div>
                   <div className="flex border-t border-gray-300">
                       <div className="flex-1 text-right p-1 pr-4">(전화번호 : {formData.applicant.phone})</div>
                   </div>
              </div>
          </div>

          {/* Land Info Header */}
           <div className="flex border-b border-black">
              <div className="w-24 bg-gray-50 flex items-center justify-center font-bold border-r border-black p-2">
                  타용도로<br/>일시 사용<br/>하려는 농지
              </div>
              <div className="flex-1">
                  <div className="flex border-b border-gray-300">
                      <div className="w-24 p-2 border-r border-gray-300 flex items-center">소재지</div>
                      <div className="flex-1 p-2 flex items-center">{formData.landUsage.location}</div>
                  </div>
                  
                  {/* Nested Table for Areas */}
                  <div className="grid grid-cols-5 text-center bg-gray-50 border-b border-gray-300 text-xs">
                      <div className="p-1 border-r border-gray-300">구분</div>
                      <div className="p-1 border-r border-gray-300">계(㎡)</div>
                      <div className="p-1 border-r border-gray-300">답</div>
                      <div className="p-1 border-r border-gray-300">전</div>
                      <div className="p-1">농지개량<br/>시설부지</div>
                  </div>
                  
                  {/* Row: Promotion Area */}
                  <div className="grid grid-cols-5 text-center border-b border-gray-300 text-xs">
                      <div className="p-2 border-r border-gray-300">농업진흥구역</div>
                      <div className="p-2 border-r border-gray-300">{(formData.landUsage.promotionArea.paddy + formData.landUsage.promotionArea.field + formData.landUsage.promotionArea.facility) || ''}</div>
                      <div className="p-2 border-r border-gray-300">{formData.landUsage.promotionArea.paddy || ''}</div>
                      <div className="p-2 border-r border-gray-300">{formData.landUsage.promotionArea.field || ''}</div>
                      <div className="p-2">{formData.landUsage.promotionArea.facility || ''}</div>
                  </div>

                   {/* Row: Protection Area */}
                   <div className="grid grid-cols-5 text-center border-b border-gray-300 text-xs">
                      <div className="p-2 border-r border-gray-300">농업보호구역</div>
                      <div className="p-2 border-r border-gray-300">{(formData.landUsage.protectionArea.paddy + formData.landUsage.protectionArea.field + formData.landUsage.protectionArea.facility) || ''}</div>
                      <div className="p-2 border-r border-gray-300">{formData.landUsage.protectionArea.paddy || ''}</div>
                      <div className="p-2 border-r border-gray-300">{formData.landUsage.protectionArea.field || ''}</div>
                      <div className="p-2">{formData.landUsage.protectionArea.facility || ''}</div>
                  </div>

                  {/* Row: Outside */}
                  <div className="grid grid-cols-5 text-center border-b border-gray-300 text-xs">
                      <div className="p-2 border-r border-gray-300">농업진흥지역 밖</div>
                      <div className="p-2 border-r border-gray-300">{(formData.landUsage.outsideArea.paddy + formData.landUsage.outsideArea.field + formData.landUsage.outsideArea.facility) || ''}</div>
                      <div className="p-2 border-r border-gray-300">{formData.landUsage.outsideArea.paddy || ''}</div>
                      <div className="p-2 border-r border-gray-300">{formData.landUsage.outsideArea.field || ''}</div>
                      <div className="p-2">{formData.landUsage.outsideArea.facility || ''}</div>
                  </div>
                  
                  {/* Row: Total */}
                  <div className="grid grid-cols-5 text-center text-xs">
                      <div className="p-2 border-r border-gray-300 font-bold">계</div>
                      <div className="p-2 border-r border-gray-300 font-bold">{formData.project.totalArea}</div>
                      <div className="p-2 border-r border-gray-300 bg-gray-100 diagonal-strike"></div>
                      <div className="p-2 border-r border-gray-300 bg-gray-100 diagonal-strike"></div>
                      <div className="p-2 bg-gray-100 diagonal-strike"></div>
                  </div>
              </div>
          </div>

          {/* Project Area Summary */}
          <div className="flex border-b border-black">
               <div className="w-32 bg-gray-50 p-2 border-r border-black flex items-center font-bold">사업예정부지 총면적</div>
               <div className="flex-1 p-2 flex items-center">
                  <span className="mr-2">{formData.project.totalArea || 0}</span> ㎡ 
                  <span className="ml-8 text-gray-600">(농업진흥지역 : {formData.project.promotionAreaTotal || 0} ㎡)</span>
               </div>
          </div>

          {/* Usage Period */}
          <div className="flex border-b border-black">
              <div className="w-32 bg-gray-50 p-2 border-r border-black flex items-center font-bold">사용기간</div>
              <div className="flex-1 p-2 flex justify-center items-center">
                  {formData.project.startDate || '____-____-____'} 부터 ~ {formData.project.endDate || '____-____-____'} 까지
              </div>
          </div>

           {/* Purpose */}
           <div className="flex border-b border-black h-32">
              <div className="w-32 bg-gray-50 p-2 border-r border-black flex items-center justify-center font-bold">
                  타용도 일시<br/>사용 목적
              </div>
              <div className="flex-1 p-2 whitespace-pre-wrap">
                  {formData.project.purpose}
              </div>
          </div>
      </div>

      {/* Disclaimer & Footer */}
      <div className="mt-8 text-center space-y-8">
          <p className="leading-relaxed text-sm">
              「농지법」 제36조, 같은 법 시행령 제37조제1항 및 같은 법 시행규칙 제32조제1항 및 제2항에 따라<br/>
              위와 같이 농지의 타용도일시사용허가(변경허가)를 신청합니다.
          </p>
          <div className="text-right mt-12 pr-12">
              <p className="mb-4">{new Date().getFullYear()}년 {new Date().getMonth() + 1}월 {new Date().getDate()}일</p>
              <div className="flex justify-end items-center gap-4">
                  <span>신청인</span>
                  <span className="font-bold text-lg">{formData.applicant.name || '(서명)'}</span>
                  <span>(서명 또는 인)</span>
              </div>
          </div>
          <div className="text-left font-bold text-xl mt-12">
              시장ㆍ군수ㆍ자치구구청장 <span className="text-base font-normal">귀하</span>
          </div>
      </div>

      {/* Attachments List */}
       <div className="mt-12 border-t-2 border-black pt-4 text-xs text-gray-600">
          <p className="font-bold mb-2">첨부서류</p>
          <ol className="list-decimal pl-4 space-y-1">
              <li>타용도로 사용하려는 기간 등이 표시된 사업계획서</li>
              <li>소유권을 입증하는 서류 또는 사용권(사용승낙서)</li>
              <li>피해방지계획서 (필요시)</li>
              <li>복구계획 및 복구비용명세서</li>
          </ol>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      <ApiKeyModal 
        isOpen={showApiKeyModal} 
        onClose={() => setShowApiKeyModal(false)} 
      />

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 no-print">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setCurrentView('landing')}>
            <div className="bg-green-600 p-2 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 hidden sm:block">농지 타용도 일시사용 허가 도우미</h1>
            <h1 className="text-xl font-bold text-gray-900 sm:hidden">농지 허가 도우미</h1>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
             <button
                onClick={() => setShowApiKeyModal(true)}
                className="flex items-center justify-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="API 키 설정"
             >
                <Settings className="h-5 w-5" />
             </button>
            
            {currentView === 'workspace' && (
              <>
                <div className="h-6 w-px bg-gray-300"></div>
                <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                        onClick={() => setActiveTab('form')}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'form' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <PenTool className="h-4 w-4" />
                        <span>작성</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('preview')}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'preview' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'} xl:hidden`}
                    >
                        <Eye className="h-4 w-4" />
                        <span>미리보기</span>
                    </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'landing' ? renderLandingPage() : (
            <div className="flex flex-col xl:flex-row gap-8 items-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                 {/* Left Column: Form */}
                 <div className={`w-full xl:w-1/2 ${activeTab !== 'preview' ? 'block' : 'hidden xl:block'}`}>
                      {renderFormContent()}
                 </div>

                 {/* Right Column: Preview */}
                 <div className={`w-full xl:w-1/2 ${activeTab === 'preview' ? 'block' : 'hidden xl:block'}`}>
                      <div className="xl:sticky xl:top-24">
                          <div className="flex justify-between items-center mb-4 xl:flex hidden">
                            <h2 className="text-lg font-bold text-gray-700 flex items-center">
                              <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                              실시간 미리보기
                            </h2>
                            <button 
                                onClick={handlePrint} 
                                className="flex items-center space-x-2 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
                            >
                                <Printer className="w-4 h-4" />
                                <span>인쇄하기</span>
                            </button>
                          </div>
                          {renderPreviewContent()}
                      </div>
                 </div>
            </div>
        )}
      </main>

      {/* Floating Action Buttons (Mobile Only for Preview) */}
      <div className="fixed bottom-6 right-6 flex flex-col space-y-4 no-print xl:hidden">
        {currentView === 'workspace' && activeTab === 'preview' && (
            <button
                onClick={handlePrint}
                className="bg-gray-800 text-white p-4 rounded-full shadow-lg hover:bg-gray-700 transition-transform hover:scale-105"
                title="인쇄하기"
            >
                <Printer className="h-6 w-6" />
            </button>
        )}
      </div>

    </div>
  );
};

export default App;