import {useI18n} from './provider';
const notes={
 ru:['О переводах','Материалы и переводы подготовлены с помощью ИИ и прошли автоматические проверки и редакторскую проверку части текстов. Ошибки ещё возможны; независимой проверки преподавателями и носителями всех языков не было.','Что проверено и как сообщить об ошибке'],
 en:['About the translations','Materials and translations were created with AI assistance, automated checks and editorial review of selected texts. Errors may remain; teachers and native speakers of every language have not independently reviewed the full collection.','Review scope and how to report an issue'],
 zh:['关于翻译','学习材料和翻译借助人工智能完成，并经过自动检查及部分文本的编辑审阅。内容仍可能存在错误；尚未由教师及各语言母语者独立审核全部材料。','审阅范围与问题反馈'],
 ko:['번역 안내','학습 자료와 번역은 AI의 도움으로 작성되었으며 자동 검사와 일부 텍스트의 편집 검토를 거쳤습니다. 오류가 남아 있을 수 있습니다. 모든 자료를 교사와 각 언어의 원어민이 독립적으로 검토한 것은 아닙니다.','검토 범위 및 오류 제보'],
 vi:['Về bản dịch','Tài liệu và bản dịch được biên soạn với sự hỗ trợ của AI, kiểm tra tự động và biên tập một phần nội dung. Vẫn có thể còn lỗi; toàn bộ tài liệu chưa được giáo viên và người bản ngữ của từng ngôn ngữ đánh giá độc lập.','Phạm vi kiểm tra và cách báo lỗi'],
 th:['เกี่ยวกับคำแปล','สื่อการเรียนและคำแปลจัดทำโดยใช้ AI ช่วย ผ่านการตรวจสอบอัตโนมัติและการทบทวนข้อความบางส่วน เนื้อหาอาจยังมีข้อผิดพลาด และยังไม่ได้รับการตรวจสอบทั้งหมดอย่างอิสระโดยครูและเจ้าของภาษาทุกภาษา','ขอบเขตการตรวจสอบและวิธีแจ้งข้อผิดพลาด'],
 es:['Acerca de las traducciones','Los materiales y las traducciones se han creado con ayuda de IA, comprobaciones automáticas y revisión editorial de parte de los textos. Aún puede haber errores; docentes y hablantes nativos de cada idioma no han revisado toda la colección de forma independiente.','Alcance de la revisión y cómo comunicar errores']
};
export function TranslationNote(){const{locale}=useI18n();const[heading,body,link]=notes[locale];return <section className="panel"><h2>{heading}</h2><p>{body}</p><a href="https://github.com/Kuretao/BoyaExamPrep/blob/main/docs/I18N.md" target="_blank" rel="noreferrer">{link}</a></section>;}
