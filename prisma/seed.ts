import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("테스트 데이터 생성 시작...");

  // 기존 데이터 삭제
  await prisma.userRecommendArticle.deleteMany({});
  await prisma.article.deleteMany({});
  await prisma.user.deleteMany({});

  // 사용자 생성
  const user1 = await prisma.user.create({
    data: {
      email: "user1@example.com",
      password: "hashed_password_1",
      username: "사용자1",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "user2@example.com",
      password: "hashed_password_2",
      username: "사용자2",
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: "user3@example.com",
      password: "hashed_password_3",
      username: "사용자3",
    },
  });

  // 메모(게시글) 생성
  const article1 = await prisma.article.create({
    data: {
      title: "첫 번째 게시글",
      content: "이것은 첫 번째 게시글의 내용입니다.",
      authorId: user1.id,
    },
  });

  const article2 = await prisma.article.create({
    data: {
      title: "두 번째 게시글",
      content: "이것은 두 번째 게시글의 내용입니다.",
      authorId: user1.id,
    },
  });

  const article3 = await prisma.article.create({
    data: {
      title: "세 번째 게시글",
      content: "이것은 세 번째 게시글의 내용입니다.",
      authorId: user2.id,
    },
  });

  // 추천 생성
  await prisma.userRecommendArticle.create({
    data: {
      userId: user2.id,
      articleId: article1.id,
    },
  });

  await prisma.userRecommendArticle.create({
    data: {
      userId: user3.id,
      articleId: article1.id,
    },
  });

  await prisma.userRecommendArticle.create({
    data: {
      userId: user1.id,
      articleId: article2.id,
    },
  });

  await prisma.userRecommendArticle.create({
    data: {
      userId: user1.id,
      articleId: article3.id,
    },
  });

  console.log("테스트 데이터 생성 완료!");
  console.log(`
생성된 데이터:
- 사용자: 3명
  - user1@example.com (ID: ${user1.id})
  - user2@example.com (ID: ${user2.id})
  - user3@example.com (ID: ${user3.id})

- 게시글: 3개
  - "${article1.title}" (ID: ${article1.id}) - 추천 2개
  - "${article2.title}" (ID: ${article2.id}) - 추천 1개
  - "${article3.title}" (ID: ${article3.id}) - 추천 1개
  `);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
