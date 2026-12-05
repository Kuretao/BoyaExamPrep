import {useEffect,useState} from 'react';
import {useI18n} from './provider';
import {loadServices} from '../config/services';
const copy={
 ru:['Обработка статистики','Регион Umami Cloud:','Срок хранения — до 6 месяцев. Сервис обрабатывает технические данные сетевого соединения; это не гарантия полной анонимности. Согласие добровольное, его можно отозвать в настройках.','Не подключено'],
 en:['Statistics processing','Umami Cloud region:','Retention is up to 6 months. The service processes technical connection data; complete anonymity is not guaranteed. Consent is optional and can be withdrawn in settings.','Not connected'],
 zh:['统计数据处理','Umami Cloud 区域：','数据最长保留 6 个月。服务会处理网络连接的技术数据，无法保证完全匿名。是否同意由您选择，并可在设置中撤回同意。','未连接'],
 ko:['통계 처리','Umami Cloud 지역:','보관 기간은 최대 6개월입니다. 서비스는 네트워크 연결의 기술 정보를 처리하므로 완전한 익명성을 보장하지 않습니다. 동의는 선택 사항이며 설정에서 철회할 수 있습니다.','연결되지 않음'],
 vi:['Xử lý thống kê','Khu vực Umami Cloud:','Dữ liệu được lưu tối đa 6 tháng. Dịch vụ xử lý thông tin kỹ thuật của kết nối mạng nên không đảm bảo ẩn danh tuyệt đối. Việc đồng ý là tự nguyện và có thể rút lại trong cài đặt.','Chưa kết nối'],
 th:['การประมวลผลสถิติ','ภูมิภาค Umami Cloud:','เก็บข้อมูลไม่เกิน 6 เดือน บริการประมวลผลข้อมูลทางเทคนิคของการเชื่อมต่อเครือข่าย จึงไม่รับประกันการไม่ระบุตัวตนอย่างสมบูรณ์ การยินยอมเป็นทางเลือกและถอนความยินยอมได้ในการตั้งค่า','ยังไม่ได้เชื่อมต่อ'],
 es:['Tratamiento de estadísticas','Región de Umami Cloud:','Los datos se conservan hasta 6 meses. El servicio procesa datos técnicos de conexión, por lo que no se garantiza un anonimato absoluto. El consentimiento es opcional y se puede retirar en ajustes.','Sin conexión']
};
export function AnalyticsDetails(){const{locale}=useI18n();const[region,setRegion]=useState('');useEffect(()=>{void loadServices().then(s=>setRegion(s.analytics.enabled?s.analytics.region||'':''));},[]);const[title,label,body,off]=copy[locale];return <section className="panel readable"><h2>{title}</h2><p>{label} <strong>{region||off}</strong></p><p>{body}</p></section>;}
