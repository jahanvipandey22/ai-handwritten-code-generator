const express = require("express");
const multer = require("multer");
const Tesseract = require("tesseract.js");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

/* Serve frontend */
app.use(express.static(__dirname));

app.get("/", (req,res)=>{
res.sendFile(path.join(__dirname,"index.html"));
});

/* Multer config */
const storage = multer.diskStorage({
destination:(req,file,cb)=>{
cb(null,"uploads/");
},
filename:(req,file,cb)=>{
cb(null,Date.now()+"-"+file.originalname);
}
});

const upload = multer({storage});

/* ---------- Code Generator ---------- */

function generateCode(text,language){

text = text.toLowerCase().replace(/[^a-z0-9 ]/g,"");

console.log("Cleaned OCR:",text);

/* FACTORIAL */

if(
text.includes("factorial") ||
text.includes("cactorial") ||
text.includes("fact")
){

if(language==="python"){
return `
n = 5
fact = 1

for i in range(1,n+1):
    fact *= i

print("Factorial =",fact)
`;
}

if(language==="cpp"){
return `
#include<iostream>
using namespace std;

int main(){

int n = 5;
int fact = 1;

for(int i=1;i<=n;i++){
fact*=i;
}

cout<<"Factorial="<<fact;
}
`;
}

return `
int n = 5;
int fact = 1;

for(int i=1;i<=n;i++){
fact*=i;
}

System.out.println("Factorial="+fact);
`;
}

/* EVEN ODD */

if(text.includes("even") || text.includes("odd")){

if(language==="python"){
return `
n=10
if n%2==0:
 print("Even")
else:
 print("Odd")
`;
}

return `
int n=10;

if(n%2==0)
System.out.println("Even");
else
System.out.println("Odd");
`;
}

/* FIBONACCI */

if(text.includes("fibonacci")){

if(language==="python"){
return `
a,b=0,1

for i in range(10):
 print(a)
 a,b=b,a+b
`;
}

return `
int a=0,b=1;

for(int i=0;i<10;i++){
System.out.print(a+" ");
int c=a+b;
a=b;
b=c;
}
`;
}

/* BUBBLE SORT */

if(text.includes("bubble sort")){

return `
int arr[]={5,1,4,2,8};

for(int i=0;i<arr.length;i++){
for(int j=0;j<arr.length-i-1;j++){

if(arr[j]>arr[j+1]){

int temp=arr[j];
arr[j]=arr[j+1];
arr[j+1]=temp;

}

}
}
`;
}

/* BINARY SEARCH */

if(text.includes("binary search")){

return `
int arr[]={1,3,5,7,9};
int key=7;

int low=0;
int high=arr.length-1;

while(low<=high){

int mid=(low+high)/2;

if(arr[mid]==key){
System.out.println("Found at "+mid);
break;
}

if(arr[mid]<key)
low=mid+1;
else
high=mid-1;

}
`;
}

return "Algorithm not recognized yet.";

}

/* ---------- API ---------- */

app.post("/upload-image",upload.single("image"),async(req,res)=>{

try{

if(!req.file){
return res.json({
text:"No file uploaded",
code:""
});
}

const language=req.body.language || "java";

const result=await Tesseract.recognize(
req.file.path,
"eng"
);

const extractedText=result.data.text;

const generatedCode=generateCode(extractedText,language);

res.json({
text:extractedText,
code:generatedCode
});

}catch(err){

console.log(err);

res.json({
text:"Error processing image",
code:""
});

}

});

/* ---------- Server ---------- */

app.listen(3000,()=>{
console.log("Server running on port 3000 🚀");
});