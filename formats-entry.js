import * as XLSX from 'xlsx';
import mammoth from 'mammoth/mammoth.browser';
import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType } from 'docx';
window.fileFormats={
 exportExcel(rows){const sheet=XLSX.utils.aoa_to_sheet(rows);sheet['!cols']=[{wch:22},{wch:14},{wch:24},{wch:24},{wch:18}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,sheet,'รายชื่อ');return new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})},
 importExcel(buffer){const wb=XLSX.read(buffer,{type:'array',cellFormula:false});if(!wb.SheetNames.length)throw Error('ไม่พบแผ่นงานในไฟล์');return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''})},
 async exportWord(rows){const table=new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:rows.map((row,index)=>new TableRow({tableHeader:index===0,children:row.map(cell=>new TableCell({children:[new Paragraph({children:[new TextRun({text:String(cell??''),bold:index===0})]})]}))}))});return Packer.toBlob(new Document({sections:[{children:[new Paragraph({text:'รายชื่อแขก'}),table]}]}))},
 async importWord(buffer){const result=await mammoth.convertToHtml({arrayBuffer:buffer});const dom=new DOMParser().parseFromString(result.value,'text/html');const table=dom.querySelector('table');if(!table)throw Error('ไม่พบตารางรายชื่อในไฟล์ Word');return Array.from(table.rows,row=>Array.from(row.cells,cell=>cell.textContent.trim()))}
};
