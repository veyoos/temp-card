<?php
// Shared by the on-screen tables and their Excel downloads.
// Compare the text users actually see, including Jalali dates and translated labels.
function report_search_normalize($text): string {
    $text=digits((string)$text);
    $text=str_replace(['ي','ى','ك','ۀ','ة','‌'],['ی','ی','ک','ه','ه',' '],$text);
    $text=preg_replace('/\s+/u',' ',trim($text)) ?? '';
    return function_exists('mb_strtolower') ? mb_strtolower($text,'UTF-8') : strtolower($text);
}
function report_matches(string $query, array $values): bool {
    $needle=report_search_normalize($query);
    if($needle==='') return true;
    foreach($values as $value) if(strpos(report_search_normalize($value),$needle)!==false) return true;
    return false;
}
function card_report_matches(array $c,string $q): bool {
    $permit=($c['permit_type']??'')==='arat' ? ('آرات'.(!empty($c['permit_request_number']) ? ': '.$c['permit_request_number'] : '')) : (($c['permit_type']??'')==='manual' ? ('دستی'.(!empty($c['has_permit_image'])?' — پیوست':'')) : 'ثبت‌نشده');
    return report_matches($q,[$c['first_name'],$c['last_name'],$c['first_name'].' '.$c['last_name'],$c['national_code'],$c['barcode'],$c['main_contractor'],$c['contractor'],$c['issuer_username'],$c['job_title'],$permit,jalali($c['created_at']),jalali($c['start_date']),jalali($c['end_date']),$c['access_area'],card_status($c)[0]]);
}
function log_report_matches(array $l,string $q): bool {
    return report_matches($q,[$l['first_name'],$l['last_name'],$l['first_name'].' '.$l['last_name'],$l['national_code'],$l['barcode'],$l['main_contractor'],$l['contractor'],$l['action']==='entry'?'ورود':'خروج',$l['username'],jalali($l['created_at']).' '.date('H:i',strtotime($l['created_at']))]);
}
function contractor_report_filter(PDO $db, string $main, string $sub): array {
    if (($main!=='' && (!ctype_digit($main) || (int)$main<1)) || ($sub!=='' && (!ctype_digit($sub) || (int)$sub<1)) || ($sub!=='' && $main==='')) throw new InvalidArgumentException('پیمانکار انتخاب‌شده معتبر نیست.');
    if ($main!=='') { $s=$db->prepare('SELECT id FROM main_contractors WHERE id=?'); $s->execute([(int)$main]); if(!$s->fetch()) throw new InvalidArgumentException('پیمانکار اصلی یافت نشد.'); }
    if ($sub!=='') { $s=$db->prepare('SELECT id FROM contractors WHERE id=? AND parent_id=?'); $s->execute([(int)$sub,(int)$main]); if(!$s->fetch()) throw new InvalidArgumentException('پیمانکار فرعی متعلق به پیمانکار اصلی انتخاب‌شده نیست.'); }
    return [(int)$main,(int)$sub];
}
function report_contractors(PDO $db): array {
    return [$db->query('SELECT id,name FROM main_contractors ORDER BY name')->fetchAll(),$db->query('SELECT id,parent_id,name FROM contractors ORDER BY name')->fetchAll()];
}
function card_report(PDO $db, string $q, string $main='', string $sub=''): array {
    $sql='SELECT c.id,c.barcode,c.first_name,c.last_name,c.national_code,c.job_title,c.permit_type,c.permit_request_number,(c.permit_image IS NOT NULL AND OCTET_LENGTH(c.permit_image)>0) AS has_permit_image,c.photo,c.contractor_id,c.start_date,c.end_date,c.access_area,c.is_active,c.disabled_reason,c.created_by,c.created_at,co.name contractor, mc.name main_contractor, co.parent_id main_contractor_id, issuer.username issuer_username FROM cards c JOIN contractors co ON co.id=c.contractor_id JOIN main_contractors mc ON mc.id=co.parent_id JOIN users issuer ON issuer.id=c.created_by'; $params=[];
    [$mainId,$subId]=contractor_report_filter($db,$main,$sub);
    if($mainId){$sql.=' WHERE co.parent_id=?';$params[]=$mainId;if($subId){$sql.=' AND co.id=?';$params[]=$subId;}}
    $sql.=' ORDER BY c.created_at DESC,c.id DESC'; $s=$db->prepare($sql); $s->execute($params); $rows=$s->fetchAll();
    return $q==='' ? $rows : array_values(array_filter($rows,fn($row)=>card_report_matches($row,$q)));
}
function log_report(PDO $db, string $q, string $type, string $from, string $to, string $main='', string $sub=''): array {
    $start=$from!==''?parse_jalali($from):null; $end=$to!==''?parse_jalali($to):null;
    if (($from!==''&&!$start)||($to!==''&&!$end)||($start&&$end&&$start>$end)||!in_array($type,['','entry','exit'],true)) throw new InvalidArgumentException('فیلترها معتبر نیستند؛ تاریخ شمسی و بازه زمانی را بررسی کنید.');
    $sql='SELECT l.*,c.first_name,c.last_name,c.national_code,c.barcode,u.username,co.name contractor,mc.name main_contractor FROM access_logs l JOIN cards c ON c.id=l.card_id JOIN users u ON u.id=l.operator_id JOIN contractors co ON co.id=c.contractor_id JOIN main_contractors mc ON mc.id=co.parent_id WHERE 1=1'; $params=[];
    [$mainId,$subId]=contractor_report_filter($db,$main,$sub);
    if($mainId){$sql.=' AND co.parent_id=?';$params[]=$mainId;if($subId){$sql.=' AND co.id=?';$params[]=$subId;}}
    if ($type!=='') { $sql.=' AND l.action=?'; $params[]=$type; }
    if ($start) { $sql.=' AND l.created_at>=?'; $params[]=$start.' 00:00:00'; }
    if ($end) { $sql.=' AND l.created_at<?'; $params[]=date('Y-m-d',strtotime($end.' +1 day')).' 00:00:00'; }
    $sql.=' ORDER BY l.created_at DESC,l.id DESC'; $s=$db->prepare($sql); $s->execute($params); $rows=$s->fetchAll();
    return $q==='' ? $rows : array_values(array_filter($rows,fn($row)=>log_report_matches($row,$q)));
}
