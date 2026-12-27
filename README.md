# 🌐 Jake Reck - AWS Portfolio  

This is my personal portfolio website, showcasing my projects, experience, and skills in software engineering and cloud architecture. The website is built with **HTML, CSS, and JavaScript** and deployed using **AWS services** for a scalable and serverless architecture.  

```mermaid
flowchart LR
    Visitor --> R53[Route 53] --> CF[CloudFront] --> S3[S3 static site]
    Visitor -- "visitor counter" --> URL[Lambda function URL] --> DDB[(DynamoDB)]
    GH[GitHub Actions] -- "sync" --> S3
    GH -- "invalidate cache" --> CF
```

## 🚀 Features  
- **Static Hosting:** Deployed via an **S3 bucket** with **CloudFront** for global content delivery.  
- **Serverless Visitor Counter:** A Lambda function updates and displays the number of visitors.  
- **Custom Domain:** Managed with **Route 53**.  
- **CI/CD Pipeline:** **GitHub Actions** syncs `website/` to S3 and invalidates the CloudFront cache on every push to `main` that changes the site.  
- **Responsive Design:** Optimized for desktop and mobile viewing.  

## 🛠 Technologies Used  
### **Frontend:**  
- **HTML5, CSS3, JavaScript**  
- **Google Fonts (Bricolage Grotesque)**  

### **Cloud & DevOps:**  
- **AWS S3** (Static site hosting)  
- **AWS CloudFront** (CDN for fast delivery)  
- **AWS Route 53** (Domain management)  
- **AWS Lambda** (Serverless visitor counter)  
- **Lambda function URL** (Endpoint the page calls for the visitor count)  
- **DynamoDB** (Database for visitor count)
- **GitHub Actions** (CI/CD)  

## 📂 Project Structure  

```plaintext
📦 aws-portfolio
 ┣ 📂 .github/workflows/
 ┃ ┗ 📜 frontend-cicd.yml   # Deploys website/ to S3 and CloudFront
 ┣ 📂 website/
 ┃ ┣ 📂 assets/images/      # Images
 ┃ ┣ 📜 index.html          # Main HTML structure
 ┃ ┣ 📜 error.html          # Error page
 ┃ ┣ 📜 styles.css          # Styling
 ┃ ┗ 📜 script.js           # Visitor counter
 ┗ 📜 README.md             # Project documentation
```
