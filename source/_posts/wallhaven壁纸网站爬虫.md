---
description: "2024 年的 Wallhaven 页面结构笔记。以壁纸转载为例，区分站点使用条款和单幅作品授权，列出发布前要核对的来源、作者和许可范围。"
title: wallhaven壁纸网站爬虫
date: 2024-07-18 14:10:07
updated: 2026-12-25 15:40:06
categories: [数据结构与算法]
tags: ['Python', '机器学习']
---
# wallhaven壁纸网站爬虫

这篇笔记记录的是 **2024 年 7 月**看到的页面。下文的链接格式和页数不是站点承诺的接口，本次编辑没有运行采集程序，也没有验证旧代码现在是否可用。

## 能看到壁纸，就能把它用在博客里吗？

不能只凭图片能打开来判断。比如想用一张壁纸做文章封面，需要分开核对两件事：

1. **站点允许怎么使用服务？** [Wallhaven 服务条款](https://wallhaven.cc/terms)的 Content 一节说明，投稿者保留其权利，授予平台的许可有适用范围，其他用户的使用仍受条款约束。[站点规则](https://wallhaven.cc/rules)也要求尊重版权、尽可能注明作者。这里核对的是 2026 年 12 月 25 日可见的页面，不据此推定获准批量采集。
2. **作品允许怎么使用？** 从作品详情页找原作者和原始发布页，核对许可是否涵盖站外发布、裁剪和你的具体用途。保留来源链接、许可版本和核对日期，并按要求署名。上传者不一定是作者，标注来源也不能代替许可。

如果只找到了缩略图，没有查到授权，就先不转载。想练习解析页面，可以用自己写的本地 HTML 和自有图片。下面的截图仅用于说明当时的页面，图中作品的转载许可尚未逐一核实。

## 基础库
```python
import os  
import time  
  
import requests  
from bs4 import BeautifulSoup  
import re

# 使用pip install re安装
```

##  思路分析

![wallhaven壁纸网站爬虫 配图 1](/images/qiniu/wallhaven壁纸网站爬虫_image_1.png)

- 分析上面的几个url，发现toplist与hot只是单词不同，page代表第几页，一页24副图片。
- 查看网页源码，分析缩略图的链接。
- 根据缩略的url与原图的url对比，发现仅需替换单词而已。
- 例如缩略图的链接https://th.wallhaven.cc/small/85/856dj2.jpg
- 原图链接https://w.wallhaven.cc/full/85/wallhaven-856dj2.jpg
- 因此仅需使用正则进行替换即可。
- 但是在爬取过程中发现有的图片无法下载，分析原因：
	- 缩略图全是jpg格式，而原图不一定是jpg格式，可能是png等等
	- 如何解决呢？总不能把全部格式全下载一遍吧。
	- 采取二级爬虫。

## 二级爬虫

```python
import os  
import time  
  
import requests  
from bs4 import BeautifulSoup  
import re  
  
download_dir = r'D:\壁纸wallhaven'  
os.makedirs(download_dir, exist_ok=True)  
  
headers = {  
    # 'referer': 'https://wallhaven.cc/',  
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.159 Safari/537.36',  
}  
# # url = "https://wallhaven.cc/toplist?page=3"  
proxies = {'http': 'http://127.0.0.1:7890', 'https': 'http://127.0.0.1:7890'}  
# response = requests.get(url, proxies=proxies)  
  
# 发起请求并获取页面内容  
base_url = "https://wallhaven.cc/toplist?page={}"  
  
start_page = 3  
end_page = 10  
  
for page in range(start_page, end_page + 1):  
    url = base_url.format(page)  
    print(f"正在爬取第{page}页")  
    print(url)  
    response = requests.get(url, proxies=proxies)  
    html_content = response.text  
  
    # 使用BeautifulSoup解析页面内容  
    soup = BeautifulSoup(html_content, "html.parser")  
    # 找到所有class为"preview"的链接  
    preview_links = soup.find_all("a", class_="preview")
```

- 上述代码获取到预览的链接
- 使用BeautifulSoup进行解析预览的链接
- 再次进行爬取，爬取预览链接里面的内容
- ![wallhaven壁纸网站爬虫 配图 2](/images/qiniu/tmp1721311387156_wallhaven壁纸网站爬虫_image_1.png)
- 可见，针对爬取到的内容进行清洗页面，获取原图链接

## 获取原图链接
```python
for page in range(start_page, end_page + 1):  
    url = base_url.format(page)  
    print(f"正在爬取第{page}页")  
    print(url)  
    response = requests.get(url, proxies=proxies)  
    html_content = response.text  
  
    # 使用BeautifulSoup解析页面内容  
    soup = BeautifulSoup(html_content, "html.parser")  
    # 找到所有class为"preview"的链接  
    preview_links = soup.find_all("a", class_="preview")  
  
    # 提取链接并打印  
    for link in preview_links:  
        href = link.get("href")  
        print("======================================")  
        print(href)  
        time.sleep(1)  
        # 发起GET请求并下载图片  
        try:  
  
            response_2 = requests.get(href, proxies=proxies)  
  
            # 使用BeautifulSoup解析HTML内容  
            soup = BeautifulSoup(response_2.text, "html.parser")  
  
            # 找到id为"wallpaper"的img标签  
            wallpaper_img = soup.find("img", id="wallpaper")
```

- 再次使用soup清洗页面，获取链接，到此即可拿到原图链接
- 再进行下载，写入文件即可

## 完整源码

```python
import os  
import time  
  
import requests  
from bs4 import BeautifulSoup  
import re  
  
download_dir = r'D:\壁纸wallhaven'  
os.makedirs(download_dir, exist_ok=True)  
  
headers = {  
    # 'referer': 'https://wallhaven.cc/',  
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.159 Safari/537.36',  
}  
# # url = "https://wallhaven.cc/toplist?page=3"  
proxies = {'http': 'http://127.0.0.1:7890', 'https': 'http://127.0.0.1:7890'}  
# response = requests.get(url, proxies=proxies)  
  
# 发起请求并获取页面内容  
base_url = "https://wallhaven.cc/toplist?page={}"  
  
start_page = 3  
end_page = 10  
  
for page in range(start_page, end_page + 1):  
    url = base_url.format(page)  
    print(f"正在爬取第{page}页")  
    print(url)  
    response = requests.get(url, proxies=proxies)  
    html_content = response.text  
  
    # 使用BeautifulSoup解析页面内容  
    soup = BeautifulSoup(html_content, "html.parser")  
    # 找到所有class为"preview"的链接  
    preview_links = soup.find_all("a", class_="preview")  
  
    # 提取链接并打印  
    for link in preview_links:  
        href = link.get("href")  
        print("======================================")  
        print(href)  
        time.sleep(1)  
        # 发起GET请求并下载图片  
        try:  
  
            response_2 = requests.get(href, proxies=proxies)  
  
            # 使用BeautifulSoup解析HTML内容  
            soup = BeautifulSoup(response_2.text, "html.parser")  
  
            # 找到id为"wallpaper"的img标签  
            wallpaper_img = soup.find("img", id="wallpaper")  
  
            # 提取链接并打印  
            src_link = wallpaper_img.get("src")  
            print(src_link)  
  
            file_name = src_link.split("/")[-1]  
            print(file_name)  
  
            # 发起GET请求并下载图片  
            response = requests.get(src_link, proxies=proxies)  
  
            # 检查请求是否成功  
            if response.status_code == 200:  
                # 保存图片到本地  
                with open(os.path.join(download_dir, f"{file_name}"), "wb") as f:  
                    f.write(response.content)  
                print("图片下载成功！" + src_link)  
            else:  
                print("下载失败，状态码：", response.status_code, '"', src_link, '"')  
        except Exception as e:  
            print("爬取失败:", e)  
            continue  # 跳过当前链接，继续处理下一个链接
```

## 注意
- 需要使用代理
- 使用clash默认端口号为7890
- 其他代理更改为对应的代理即可
- 壁纸保存的位置
- 代理
- 开始与结束的页码，一页24张
![wallhaven壁纸网站爬虫 配图 3](/images/qiniu/wallhaven%E5%A3%81%E7%BA%B8%E7%BD%91%E7%AB%99%E7%88%AC%E8%99%AB_image_2.png)
![wallhaven壁纸网站爬虫 配图 4](/images/qiniu/tmp1721311391758_wallhaven%E5%A3%81%E7%BA%B8%E7%BD%91%E7%AB%99%E7%88%AC%E8%99%AB_image_2.png)

