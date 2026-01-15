import { test, expect } from './fixture/fixture';

test('购物车与支付组合流程冒烟测试', async ({ page }) => {
  // 1. 访问首页并添加商品到购物车
  await page.goto('https://yourshop.example.com');
  await expect(page).toHaveTitle(/购物/);
  // 假设商品列表中有按钮添加第一个商品
  await page.click('button[data-test="add-to-cart"]');
  // 验证购物车中商品数量为1
  await page.click('a[href="/cart"]');
  const cartCount = await page.locator('.cart-item').count();
  expect(cartCount).toBe(1);

  // 2. 修改购物车中商品数量，验证数量更新
  const quantityInput = page.locator('.cart-item input[type="number"]');
  await quantityInput.fill('2');
  await page.click('button[data-test="update-cart"]');
  // 验证数量更新成功
  expect(await quantityInput.inputValue()).toBe('2');

  // 3. 进入结算页面，验证必填项存在
  await page.click('button[data-test="checkout"]');
  await expect(page).toHaveURL(/checkout/);
  await expect(page.locator('input[name="name"]')).toBeVisible();
  await expect(page.locator('input[name="address"]')).toBeVisible();

  // 4. 填写支付信息，测试表单验证
  // 先尝试提交空表单，验证错误提示
  await page.click('button[data-test="submit-order"]');
  await expect(page.locator('.error-message')).toContainText('必填');

  // 填写完整且格式正确的信息
  await page.fill('input[name="name"]', '测试用户');
  await page.fill('input[name="address"]', '测试地址 123');
  await page.fill('input[name="cardNumber"]', '4111111111111111');
  await page.fill('input[name="expiryDate"]', '12/25');
  await page.fill('input[name="cvv"]', '123');

  // 再次提交，验证无错误
  await page.click('button[data-test="submit-order"]');
  await expect(page.locator('.error-message')).toHaveCount(0);

  // 5. 验证订单确认页面显示订单详情
  await expect(page).toHaveURL(/order-confirmation/);
  await expect(page.locator('h1')).toHaveText(/订单确认/);
  await expect(page.locator('.order-summary')).toBeVisible();
});