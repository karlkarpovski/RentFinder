export const languages = { en: "English", vi: "Tiếng Việt", ru: "Русский" } as const;
export type Locale = keyof typeof languages;

export function localeFrom(value: unknown): Locale {
  return value === "vi" || value === "ru" ? value : "en";
}

export const messages: Record<string, readonly [string, string]> = {
  "{source} · Checked {date}": ["{source} · Đã kiểm tra {date}", "{source} · Проверено {date}"],
  "Reported available": ["Nguồn báo còn phòng", "Источник сообщает, что жильё доступно"],
  "Reported unavailable": ["Nguồn báo hết phòng", "Источник сообщает, что жильё недоступно"],
  "Stale": ["Đã lâu chưa cập nhật", "Давно не обновлялось"],
  "Exact": ["Chính xác", "Точный"],
  "Area only": ["Chỉ có khu vực", "Известен только район"],
  "Some values need review": ["Một số giá trị cần kiểm tra", "Некоторые данные требуют проверки"],
  "See source": ["Xem nguồn", "См. источник"],
  "Open original post": ["Mở tin đăng gốc", "Открыть оригинал объявления"],
  "Suggest a listing": ["Đề xuất tin cho thuê", "Предложить объявление"],
  "Listing link": ["Liên kết tin đăng", "Ссылка на объявление"],
  "Send for review": ["Gửi để xem xét", "Отправить на проверку"],
  "Sending…": ["Đang gửi…", "Отправка…"],
  "Link queued for review.": ["Đã lưu liên kết để xem xét.", "Ссылка отправлена на проверку."],
  "Enter a listing link from a supported website.": ["Nhập liên kết từ một trang web được hỗ trợ.", "Укажите ссылку на объявление с поддерживаемого сайта."],
  "Too many submissions. Try again in a minute.": ["Quá nhiều lượt gửi. Hãy thử lại sau một phút.", "Слишком много запросов. Повторите через минуту."],
  "Link submissions are temporarily unavailable.": ["Tính năng gửi liên kết tạm thời không khả dụng.", "Отправка ссылок временно недоступна."],
  "Đà Nẵng": ["Đà Nẵng", "Дананг"],
  "Vietnam": ["Việt Nam", "Вьетнам"],
  "UEd · University of Da Nang": ["Đại học Sư phạm · Đại học Đà Nẵng", "UEd · Педагогический университет Дананга"],
  "DUT · University of Da Nang": ["Đại học Bách khoa · Đại học Đà Nẵng", "DUT · Политехнический университет Дананга"],
  "Duy Tân University": ["Đại học Duy Tân", "Университет Дуй Тан"],
  "{amount}m ₫": ["{amount} tr ₫", "{amount} млн ₫"],
  "Language":["Ngôn ngữ","Язык"],
  "Skip to content":["Chuyển đến nội dung","Перейти к содержимому"],
  "Loading rooms…":["Đang tải phòng…","Загрузка объявлений…"],
  "Loading the room map…":["Đang tải bản đồ phòng…","Загрузка карты…"],
  "Rooms could not load":["Không thể tải danh sách phòng","Не удалось загрузить объявления"],
  "Try again":["Thử lại","Повторить"],
  "Primary":["Điều hướng chính","Основная навигация"],
  "Discover":["Tìm phòng","Поиск жилья"],
  "Saved":["Đã lưu","Избранное"],
  "Saved rooms":["Phòng đã lưu","Избранные объявления"],
  "Find a room near campus":["Tìm phòng gần trường","Найдите жильё рядом с университетом"],
  "Your shortlist on this device.":["Danh sách phòng đã lưu trên thiết bị này.","Объявления, сохранённые на этом устройстве."],
  "Search student rentals across Đà Nẵng.":["Tìm phòng thuê cho sinh viên tại Đà Nẵng.","Поиск студенческого жилья в Дананге."],
  "Demo listings":["Tin mẫu","Примеры объявлений"],
  "Neighbourhood, university or street":["Khu vực, trường đại học hoặc đường","Район, университет или улица"],
  "Search":["Tìm kiếm","Найти"],
  "Filters":["Bộ lọc","Фильтры"],
  "Distance from":["Khoảng cách từ","Расстояние от"],
  "Clear map location":["Xóa vị trí trên bản đồ","Сбросить точку на карте"],
  "Minimum rent (₫)":["Giá thuê tối thiểu (₫)","Аренда от (₫)"],
  "Maximum rent (₫)":["Giá thuê tối đa (₫)","Аренда до (₫)"],
  "Room type":["Loại phòng","Тип жилья"],
  "Any type":["Mọi loại phòng","Любой тип"],
  "Amenity":["Tiện nghi","Удобства"],
  "Any amenity":["Mọi tiện nghi","Любые удобства"],
  "Radius (km)":["Bán kính (km)","Радиус (км)"],
  "Select a campus or map point first":["Hãy chọn trường hoặc một điểm trên bản đồ trước","Сначала выберите университет или точку на карте"],
  "Apply filters":["Áp dụng bộ lọc","Применить фильтры"],
  "From {name}":["Từ {name}","От {name}"],
  "Sort by":["Sắp xếp theo","Сортировка"],
  "Relevance":["Mức độ phù hợp","По соответствию"],
  "Newest checked":["Kiểm tra gần đây nhất","По дате проверки"],
  "Lowest price":["Giá thấp nhất","Сначала дешевле"],
  "Distance":["Khoảng cách","По расстоянию"],
  "Compare":["So sánh","Сравнить"],
  "Room comparison":["So sánh phòng","Сравнение жилья"],
  "Compare selected rooms":["So sánh các phòng đã chọn","Сравнение выбранных объявлений"],
  "Details":["Thông tin","Параметры"],
  "Monthly rent":["Giá thuê hằng tháng","Аренда в месяц"],
  "Additional charges":["Chi phí phát sinh","Дополнительные расходы"],
  "Deposit":["Tiền đặt cọc","Залог"],
  "Room size":["Diện tích phòng","Площадь"],
  "Amenities":["Tiện nghi","Удобства"],
  "Unknown":["Chưa rõ","Не указано"],
  "Results view":["Cách hiển thị kết quả","Вид результатов"],
  "List":["Danh sách","Список"],
  "Map":["Bản đồ","Карта"],
  "Room results":["Kết quả tìm phòng","Результаты поиска"],
  "No rooms saved yet":["Chưa lưu phòng nào","Избранных объявлений пока нет"],
  "Loading saved rooms…":["Đang tải phòng đã lưu…","Загрузка избранного…"],
  "No rooms match your search":["Không tìm thấy phòng phù hợp","По вашему запросу ничего не найдено"],
  "Clear search and filters":["Xóa tìm kiếm và bộ lọc","Сбросить поиск и фильтры"],
  "View {title}":["Xem {title}","Открыть «{title}»"],
  "Save {title}":["Lưu {title}","Сохранить «{title}»"],
  "Unsave {title}":["Bỏ lưu {title}","Убрать «{title}» из избранного"],
  "Area unknown":["Chưa rõ diện tích","Площадь не указана"],
  "monthly rent":["giá thuê hằng tháng","аренда в месяц"],
  "/ month":["/ tháng","/ мес."],
  "{distance} km straight line":["{distance} km theo đường thẳng","{distance} км по прямой"],
  "{distance} km straight line from {name}":["{distance} km theo đường thẳng từ {name}","{distance} км по прямой от {name}"],
  "Demo fixture · Checked {date}":["Tin mẫu · Đã kiểm tra {date}","Пример · Проверено {date}"],
  "Room map":["Bản đồ phòng","Карта объявлений"],
  "Approximate room locations":["Vị trí phòng ước tính","Примерное расположение жилья"],
  "Đà Nẵng Bay":["Vịnh Đà Nẵng","Залив Дананг"],
  "Choose a location on the diagram":["Chọn vị trí trên sơ đồ","Выбрать точку на схеме"],
  "Selected map location":["Vị trí đã chọn trên bản đồ","Выбранная точка на карте"],
  "Demo diagram · Select a point to measure straight-line distance":["Sơ đồ mẫu · Chọn một điểm để đo khoảng cách theo đường thẳng","Демонстрационная схема · Выберите точку для расчёта расстояния по прямой"],
  "Back to rooms":["Quay lại danh sách phòng","Назад к объявлениям"],
  "Back to room details":["Quay lại thông tin phòng","К объявлению"],
  "Room details":["Thông tin phòng","Об объявлении"],
  "Availability":["Tình trạng cho thuê","Статус аренды"],
  "Address precision":["Độ chính xác của địa chỉ","Точность адреса"],
  "Approximate":["Ước tính","Примерный"],
  "Original publication":["Ngày đăng gốc","Дата публикации"],
  "First discovered":["Lần đầu ghi nhận","Впервые найдено"],
  "Last checked":["Kiểm tra lần cuối","Последняя проверка"],
  "Last seen":["Ghi nhận lần cuối","Последнее обнаружение"],
  "Source":["Nguồn","Источник"],
  "RentFinder demo fixtures":["Dữ liệu mẫu RentFinder","Демонстрационные данные RentFinder"],
  "Extraction confidence":["Độ tin cậy của dữ liệu trích xuất","Достоверность извлечения"],
  "Sample data":["Dữ liệu mẫu","Демонстрационные данные"],
  "Illustrative interior for this sample listing":["Ảnh nội thất minh họa cho tin mẫu","Иллюстрация интерьера для примера объявления"],
  "Illustrative photo · Demo listing":["Ảnh minh họa · Tin mẫu","Иллюстрация · Пример объявления"],
  "Open demo source":["Mở nguồn mẫu","Открыть источник примера"],
  "Demo fixture source":["Nguồn tin mẫu","Источник примера"],
  "This fictional post is provided for testing. Availability is unknown.":["Đây là tin hư cấu dùng để thử nghiệm. Chưa rõ tình trạng cho thuê.","Это вымышленное объявление для тестирования. Статус аренды неизвестен."],
  "Report this listing":["Báo cáo tin này","Пожаловаться на объявление"],
  "Reason":["Lý do","Причина"],
  "Select a reason":["Chọn lý do","Выберите причину"],
  "Incorrect information":["Thông tin sai","Неверная информация"],
  "Duplicate listing":["Tin trùng lặp","Дубликат объявления"],
  "Room unavailable":["Phòng không còn cho thuê","Жильё больше не сдаётся"],
  "Removal request":["Yêu cầu gỡ tin","Запрос на удаление"],
  "Save demo report":["Lưu báo cáo mẫu","Сохранить пробную жалобу"],
  "Demo report saved on this device.":["Đã lưu báo cáo mẫu trên thiết bị này.","Пробная жалоба сохранена на этом устройстве."],
  "This browser could not save the demo report.":["Trình duyệt không thể lưu báo cáo mẫu.","Браузер не смог сохранить пробную жалобу."],
  "Private room":["Phòng riêng","Отдельная комната"],
  "Studio":["Căn hộ studio","Студия"],
  "Shared room":["Phòng ở chung","Место в общей комнате"],
  "Wi-Fi":["Wi-Fi","Wi-Fi"],
  "Air conditioning":["Điều hòa","Кондиционер"],
  "Kitchen":["Bếp","Кухня"],
  "Laundry":["Giặt đồ","Стирка"],
  "Bright room near UEd":["Phòng sáng gần Đại học Sư phạm","Светлая комната рядом с UEd"],
  "Studio on Nguyễn Lương Bằng":["Căn hộ studio trên đường Nguyễn Lương Bằng","Студия на улице Nguyễn Lương Bằng"],
  "Shared room near campus":["Phòng ở chung gần trường","Место в общей комнате рядом с университетом"],
  "Private room off Hà Huy Tập":["Phòng riêng gần đường Hà Huy Tập","Отдельная комната рядом с улицей Hà Huy Tập"],
  "A furnished room with a desk and a window, near the University of Education campus.":["Phòng có nội thất, bàn học và cửa sổ, gần Đại học Sư phạm.","Меблированная комната с письменным столом и окном рядом с педагогическим университетом."],
  "A compact studio with a private kitchenette and space for a study table.":["Căn hộ studio nhỏ có bếp riêng và chỗ đặt bàn học.","Компактная студия с собственной мини-кухней и местом для письменного стола."],
  "A bed in a shared room with access to a washing machine.":["Một chỗ ngủ trong phòng ở chung, có thể sử dụng máy giặt.","Кровать в общей комнате с доступом к стиральной машине."],
  "A private room off Hà Huy Tập with access to a shared kitchen.":["Phòng riêng gần đường Hà Huy Tập, có bếp dùng chung.","Отдельная комната рядом с улицей Hà Huy Tập с доступом к общей кухне."],
  "Electricity billed separately. Rate unknown.":["Tiền điện tính riêng. Chưa rõ đơn giá.","Электричество оплачивается отдельно. Тариф неизвестен."]
};

export function translator(locale: Locale) {
  return (key: string, values: Record<string, string | number> = {}) => {
    const entry = Object.hasOwn(messages, key) ? messages[key] : undefined;
    const translation = locale === "en" || !entry ? key : entry[locale === "vi" ? 0 : 1];
    return translation.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
  };
}

export function resultCount(locale: Locale, count: number, saved: boolean) {
  if (locale === "vi") return saved ? `${count} phòng đã lưu` : `Tìm thấy ${count} phòng`;
  if (locale === "ru") {
    const category = new Intl.PluralRules("ru").select(count);
    const noun = category === "one" ? "объявление" : category === "few" ? "объявления" : "объявлений";
    const verb = saved ? "Сохранено" : "Найдено";
    return `${verb} ${count} ${noun}`;
  }
  return `${count} ${count === 1 ? "room" : "rooms"} ${saved ? "saved" : "found"}`;
}

export function decimal(locale: Locale, amount: number) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(amount);
}
