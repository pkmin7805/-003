import { ApplicationForm, ApplicationType, ApplicantInfo, LandUsageInfo, ProjectInfo, DetailedLandItem } from './types';

export const INITIAL_APPLICANT: ApplicantInfo = {
  name: '',
  idNumber: '',
  address: '',
  phone: ''
};

export const INITIAL_LAND_DETAIL = {
  paddy: 0,
  field: 0,
  facility: 0
};

export const INITIAL_LAND_USAGE: LandUsageInfo = {
  location: '',
  promotionArea: { ...INITIAL_LAND_DETAIL },
  protectionArea: { ...INITIAL_LAND_DETAIL },
  outsideArea: { ...INITIAL_LAND_DETAIL }
};

export const INITIAL_PROJECT: ProjectInfo = {
  totalArea: 0,
  promotionAreaTotal: 0,
  startDate: '',
  endDate: '',
  purpose: ''
};

export const INITIAL_FORM: ApplicationForm = {
  type: ApplicationType.PERMISSION,
  applicant: INITIAL_APPLICANT,
  landUsage: INITIAL_LAND_USAGE,
  project: INITIAL_PROJECT,
  detailedList: []
};

export const SAMPLE_PROMPT = `예시:
경기도 김포시 고촌읍 신곡리 123번지 일대 논 500평을 2024년 3월 1일부터 2024년 12월 31일까지 건설 자재 야적장으로 일시 사용하고 싶습니다. 신청인은 홍길동이고, 주민번호는 800101-1234567, 주소는 서울시 강남구 역삼동입니다.`;