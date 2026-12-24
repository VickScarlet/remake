/**
 * Toy JS SDK 类型声明（面向创作者）
 *
 * 用法：把本文件放进你的 Toy 项目（如 `types/toy.d.ts`），TypeScript 会自动加载，
 * 无需 import 即可获得 `window.toy` 的类型检查与补全。
 *
 * 前置：页面 `<head>` 中引入
 *   <script src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>
 * 加载后 SDK 把实例挂到全局 `window.toy`；除同步返回取消函数的
 * `onContainerChange` 外，其余方法返回 Promise。
 *
 * 通用约定：
 * - 所有方法抛出的 Error，message 统一带 `[ToySDK]` 前缀。
 * - 数据类能力（作者 / 视频互动）不抛错时通过 `status` 字段表达结果，
 *   需要先判断 `status === 'ok'` 再读 `data` / `items`。`getUserProfile`、
 *   `getAuthorVideoRange` 与 `getAnnualReport` 例外：直接返回数据，失败时 Promise reject。
 * - 云存储与排行榜失败时 Promise reject，需要 try/catch。
 */

declare namespace ToySDK {
  // ---------------------------------------------------------------------------
  // 页面跳转
  // ---------------------------------------------------------------------------

  /**
   * 站内跳转的目标页面类型。
   *
   * `live` 起的 9 个类型是新增的，旧版 App 不识别时 SDK 会抛出 `unsupported`。
   * 调用前可用 `isSupport('navigate.<type>')` 探测，例如 `isSupport('navigate.live')`。
   */
  type StationNavigateType =
    | 'video' | 'space' | 'search' | 'opus' | 'tribee' | 'toy' | 'topic'
    | 'live' | 'pgc' | 'article' | 'dynamic' | 'favorite' | 'audio' | 'cheese' | 'game' | 'manga'

  /**
   * 商业跳转的地址与归因参数由平台生成。传入纯数字字符串 `id`，并省略 `extra`。
   * - shop：任意 B站小店的主账号 mid，可在「小店后台 → 店铺信息设置 → 店铺主账号」查看。
   * - creative：任意创意的 ID，可在「创作中心 → 收益中心 → 创意企划」查看。
   * - item：小店商品 ID。作者须在「创作中心 → 收益管理 → 悬赏带货」开通带货权限，
   *   且商品属于其关联小店（包括主账号、官方号、授权号、子账号）。
   *
   * App 内的 `item` 跳转需要 9.22.0 或以上版本。入口调用失败时请提示用户：
   * 「请检查当前哔哩哔哩APP是否已更新至9.22.0及以上版本，请更新后重试」。
   * 商品未满足带货权限或小店关联要求时，交易落地页会展示失败原因，请在开发时实际验证。
   * 旧版客户端不识别商业跳转类型时，SDK 会抛出 `unsupported`。
   */
  type CommercialNavigateType = 'shop' | 'creative' | 'item'

  /**
   * 收藏集 / 装扮详情。App 内由平台宿主页拼固定地址并新开原生容器打开（返回后回到当前 Toy），
   * Web 端新开标签页打开。不依赖客户端发版，可用 `isSupport('navigate.collection')` /
   * `isSupport('navigate.suit')` 探测（宿主页版本过旧时为 `false`）。
   * - collection：收藏集，`id` 为收藏集 `act_id`（1 到 20 位纯数字）；
   *   可选 `extra.lottery_id`（1 到 20 位纯数字），并可透传 `f_source`、`from` 等参数。
   * - suit：装扮，`id` 为装扮 `id`（1 到 20 位纯数字），可透传 `f_source`、`from` 等参数。
   */
  type HostNavigateType = 'collection' | 'suit'

  type NavigateType = StationNavigateType | CommercialNavigateType | HostNavigateType

  interface NavigateReq {
    /** 目标页面类型。 */
    type: NavigateType
    /**
     * 资源标识，随 `type` 变化：
     * - video: BV 号，如 `BV1Hh411S7Ys`
     * - space: 用户 mid
     * - search: 搜索关键词（SDK 内部会做 URL 编码）
     * - opus: 图文 / 动态 id
     * - tribee: 小站 id
     * - toy: toy id
     * - topic: 话题 topic_id
     * - live: 直播间号 room_id
     * - pgc: 番剧 / 影视，`ss` + season_id（如 `ss28747`）或 `ep` + ep_id
     * - article: 专栏文章 cvid（纯数字，不带 `cv`）
     * - dynamic: 动态 id（转发、视频、纯文字等任意动态）
     * - favorite: 收藏夹 media_id
     * - audio: 音频 au 号（纯数字，不带 `au`）
     * - cheese: 课堂，`ss` + season_id 或 `ep` + ep_id
     * - game: 游戏 game_base_id
     * - manga: 漫画 comic_id（纯数字，不带 `mc`）
     * - shop: 小店主账号 mid
     * - creative: 创意 ID
     * - item: 小店商品 ID
     * - collection: 收藏集 act_id（纯数字）
     * - suit: 装扮 id（纯数字）
     *
     * 商业 ID、collection / suit 的 ID 与 live / article / dynamic / favorite / audio / game / manga 的 ID 须为 1 到 20 位纯数字字符串，
     * pgc / cheese 须为 `ss` 或 `ep` 加 1 到 20 位数字，否则会抛出 `invalid_param`。
     */
    id: string
    /**
     * 站内跳转可透传额外查询参数。来源归因参数（`from_spmid`、`spm_id_from`）由平台注入，
     * 在 `extra` 里传同名键会被丢弃。商业跳转请省略此字段，传入非空对象会抛出 `invalid_param`。
     *
     * collection / suit 的 `extra` 须为普通对象，只透传非空字符串值；平台写入的参数
     * （collection 的 `act_id`、`hybrid_set_header`、`-Abrowser`，suit 的 `id`、`navhide`、
     * `native.theme`、`night`）不能被覆盖。collection 的 `extra.lottery_id` 须为 1 到 20 位纯数字，
     * 传空串或非法值会抛出 `invalid_param`。
     */
    extra?: Record<string, string>
  }

  // ---------------------------------------------------------------------------
  // 保存图片
  // ---------------------------------------------------------------------------

  /** `url` 与 `base64Data` 二选一，两者都不传则由客户端返回错误；同时传时客户端优先用 `url`。 */
  interface SaveImageReq {
    /** 网络图片地址。由客户端下载后写入相册，不受 base64 体积影响。 */
    url?: string
    /**
     * base64 图片数据，可带 `data:image/...;base64,` 前缀，也可只传纯 base64。
     *
     * 上限 5MB（5242880）。口径是 base64 字符串本身的长度，前缀和换行等空白字符
     * 都计入，不按解码后的原图大小算（base64 约为原图 4/3，5MB 字符串约对应
     * 3.75M 原图）。超限时直接 reject，可按 `error.type === 'invalid_param'`
     * 判定。
     *
     * 未超限时也建议把 base64 字符串控制在 2M 以内：字符串越大，保存越慢、
     * 内存占用越高。这是体验建议，不是会报错的红线；只有超过 5MB 才会抛错。
     * 更大的图请改用 `url`。
     */
    base64Data?: string
    /** 申请相册权限时展示给用户的提示文案。 */
    hintMsg?: string
  }

  interface SaveImageResp {
    /** 保存后的本地文件路径，由客户端返回。 */
    localPath: string
  }

  // ---------------------------------------------------------------------------
  // 保存媒体（图片 / GIF / 视频）
  // ---------------------------------------------------------------------------

  /** `image` 覆盖静态图与 GIF（由 `mimeType` 区分）；`video` 为视频。 */
  type SaveMediaType = 'image' | 'video'

  /**
   * 数据来源 `url` / `base64Data` / `blob` 至少传一个，同时传时优先级 `url` > `base64Data` > `blob`。
   * 视频优先用 `url`；base64 / blob 会在 iframe、宿主页、客户端之间整段复制，体积越大内存峰值越高。
   */
  interface SaveMediaReq {
    type: SaveMediaType
    /**
     * 图片：`image/png` `image/jpeg` `image/gif` `image/webp`；
     * 视频：`video/mp4` `video/quicktime` `video/webm`。
     * 不传时依次从 data URL 前缀、`blob.type`、`fileName`、`url` 扩展名推断，推断不出会 reject。
     */
    mimeType?: string
    /** 写入相册的文件名（不含路径，≤64 字符，字母数字中文与 `_-.`）。不传由 SDK 生成。 */
    fileName?: string
    /** 端可访问的 http(s) 地址，由客户端流式下载，单文件 ≤ 200MB。 */
    url?: string
    /** base64 数据，可带 data URL 前缀。上限：图片 5MB、视频 20MB（按字符串长度算）。 */
    base64Data?: string
    /** Blob / File（如 MediaRecorder 录制结果），SDK 内部转 base64，上限同 `base64Data`。 */
    blob?: Blob
    /** 申请相册权限时展示给用户的提示文案。 */
    hintMsg?: string
    /** 附加元数据，均为可选正数。 */
    metadata?: { width?: number; height?: number; durationMs?: number }
  }

  interface SaveMediaResp {
    /** 保存后的本地文件路径，由客户端返回。 */
    localPath: string
  }

  // ---------------------------------------------------------------------------
  // 分享与二维码
  // ---------------------------------------------------------------------------

  interface ShareReq {
    /**
     * 相对当前 Toy 页面根（`/toy/<slug>/`）的路径，可带 query，如 `result.html?score=100`。
     *
     * 完整分享链接由平台生成，Toy 不能自行指定完整 URL。路径只能落在当前 Toy 内：
     * 传绝对 URL 或用 `../` 越界到其他 Toy / 外域会抛 `invalid_param`。
     */
    path: string
  }

  interface QrCodeReq {
    /**
     * 相对当前 Toy 页面根（`/toy/<slug>/`）的路径，可带 query。
     * 不传（或传空串）时指向当前 Toy 首页 `index.html`。
     *
     * 传了则与 `ShareReq.path` 同一约定：二维码内容由平台生成，
     * Toy 不能自行指定完整 URL；传绝对 URL 或用 `../` 越界到其他 Toy / 外域会抛 `invalid_param`。
     */
    path?: string
    /** 二维码边长（像素），取值区间 `[80, 1024]` 的整数。不传默认 `320`，越界或非整数抛 `invalid_param`。 */
    size?: number
  }

  interface QrCodeResp {
    /**
     * PNG 图片的完整 data URL（`data:image/png;base64,...`），可直接赋给 `img.src`。
     *
     * 也可原样作为 `SaveImageReq.base64Data` 传入，不用先去掉
     * `data:image/png;base64,` 前缀。
     */
    base64: string
    /** 二维码实际编码的完整链接，由平台生成。 */
    url: string
  }

  /**
   * 分享图片本身（非链接的卡片配图）。字段形制与 `SaveImageReq` 一致。
   * `url` 与 `base64Data` 至少传一个，都不传本地抛 `invalid_param`；同时传时以 `url` 为准。
   */
  interface SharePictureReq {
    /** 网络图片地址。图片较大时优先用 url。 */
    url?: string
    /** base64 图片数据，最大 2M，超出由端侧拒绝。 */
    base64Data?: string
  }

  // ---------------------------------------------------------------------------
  // 容器状态与控制
  // ---------------------------------------------------------------------------

  /** 当前容器设备类型。折叠屏展开、平板分屏等场景下可能变化。 */
  type ToyDeviceType = 'phone' | 'tablet' | 'desktop' | 'unknown'

  /** 当前实际方向；`setContainerMode` 请求还接受 `auto`。 */
  type ToyOrientation = 'portrait' | 'landscape'

  /** Toy 实际可用尺寸，单位为 CSS px。 */
  interface ToyViewport {
    width: number
    height: number
  }

  /** 沉浸态下系统状态栏与导航栏占用的空间（`top` 已包含右上角胶囊按钮），单位为 CSS px。 */
  interface ToySafeArea {
    top: number
    right: number
    bottom: number
    left: number
  }

  /** `ToyContainerState.changedFields` 中可能出现的字段名。 */
  type ToyContainerField = 'deviceType' | 'viewport' | 'orientation' | 'immersive' | 'safeArea'

  /** 容器当前完整状态。 */
  interface ToyContainerState {
    deviceType: ToyDeviceType
    viewport: ToyViewport
    orientation: ToyOrientation
    immersive: boolean
    safeArea: ToySafeArea
    /** 首次推送包含全部字段；主动读取 `getContainerState` 时为空数组。 */
    changedFields: ToyContainerField[]
  }

  /** 原子更新方向与沉浸状态；未传字段保持当前状态。 */
  interface SetContainerModeReq {
    /** 目标方向；`auto` 表示跟随系统。 */
    orientation?: ToyOrientation | 'auto'
    /** 是否沉浸显示。 */
    immersive?: boolean
  }

  /** `onContainerChange` 的状态通知。 */
  type ContainerStateListener = (state: ToyContainerState) => void

  // ---------------------------------------------------------------------------
  // 播放器状态与控制、页面关闭通知
  // ---------------------------------------------------------------------------

  /** `ToyPlayerState.changedFields` 中可能出现的字段名（不含采样时刻 `timestamp`）。 */
  type ToyPlayerField = 'position' | 'duration' | 'playing' | 'muted' | 'rate'

  /**
   * 宿主视频播放器当前完整状态。
   *
   * `position` / `rate` / `timestamp` 是同一时刻采样的一组值，不要只取 `position` 当作当前进度：
   * 实时进度 = `position + (Date.now() - timestamp) * rate`。
   */
  interface ToyPlayerState {
    /** 采样时刻的播放位置，单位毫秒。 */
    position: number
    /** 视频总时长，单位毫秒；端侧未知时为 0。 */
    duration: number
    playing: boolean
    muted: boolean
    /** 采样时刻的实际播放速率：1 为原速、2 为二倍速；暂停 / 卡顿 / 未就绪时为 0。 */
    rate: number
    /** `position` 与 `rate` 的采样时刻，epoch 毫秒，与 `Date.now()` 同源。 */
    timestamp: number
    /** 首次推送包含全部字段；主动读取 `getPlayerState` 时为空数组。 */
    changedFields: ToyPlayerField[]
  }

  /** 原子更新播放位置、播放 / 暂停与静音；未传字段保持当前状态，三项都不传本地抛 `invalid_param`。 */
  interface SetPlayerStateReq {
    /** 目标播放位置，单位毫秒，须为非负整数。 */
    position?: number
    playing?: boolean
    muted?: boolean
  }

  /** `onPlayerChange` 的状态通知。 */
  type PlayerStateListener = (state: ToyPlayerState) => void

  /** `onPageClose` 的关闭通知，无参数。 */
  type PageCloseListener = () => void

  // ---------------------------------------------------------------------------
  // 用户信息
  // ---------------------------------------------------------------------------

  interface UserProfileResp {
    /** 头像地址，SDK 已统一归一化为 https 与 p0 CDN 域名。 */
    avatar: string
    /** 昵称。 */
    nickname: string
    /**
     * B站主站账号等级，0–6（LV0–LV6）。可用于实现「LV2 及以上才能玩」这类门槛，门槛由 Toy 自行判断与提示，平台不拦截。
     * 用 `isSupport('getUserProfile.level')` 探测：为 false（老版本 SDK）或字段缺失时，表示拿不到等级，请按「无法判断」降级，不要当作 LV0。
     */
    level?: number
    /** 当前登录用户在当前 Toy 内的稳定假名标识，不是鉴权凭证；功能未启用时可能不返回。 */
    toyOpenId?: string
  }

  // ---------------------------------------------------------------------------
  // 小站站友
  // ---------------------------------------------------------------------------

  interface TribeeMembershipReq {
    /**
     * 小站 ID：小站首页 `https://www.bilibili.com/bubble/home/{id}` 里的数字，写死在代码或配置里即可，
     * 平台不做登记。必须是正整数（字符串 `'86'` 会本地抛 `invalid_param`）。填错的 ID 返回 `station_unavailable`。
     */
    tribeeId: number
  }

  /**
   * - `member`：当前用户是该站站友（含站长、管理员）
   * - `not_member`：已登录，但不是该站站友（含已退出、被移出）
   * - `anonymous`：未登录
   * - `station_unavailable`：小站不存在、已解散或当前不可访问
   */
  type TribeeMembershipStatus = 'member' | 'not_member' | 'anonymous' | 'station_unavailable'

  interface TribeeMembershipResp {
    status: TribeeMembershipStatus
  }

  /** `getIdentityToken` 的返回：平台签名的短期身份令牌。 */
  interface IdentityTokenResp {
    /** JWT（ES256）字符串，原样发给 Toy 自己的服务端验证。 */
    token: string
    /** 过期时间，unix 秒。 */
    expiresAt: number
  }

  // ---------------------------------------------------------------------------
  // 数据类能力的状态枚举
  // ---------------------------------------------------------------------------

  /**
   * 数据类能力的整体状态。
   * - `ok`: 成功
   * - `partial`: 批量请求部分成功，逐项状态见各 item 的 `status`
   * - `unauthorized`: 未登录
   * - `denied`: 用户拒绝了数据使用确认
   * - `unsupported`: 当前环境不支持（如外部手机浏览器，SDK 会引导打开 B站 App）
   * - `toy_context_unavailable`: 拿不到当前 toy 上下文
   * - `author_mismatch`: 请求的资源不属于当前 Toy 作者（视频既非其投稿，也未以联合投稿身份参与创作）
   * - `video_not_found`: 视频不存在
   * - `video_invisible`: 视频对当前用户不可见
   * - `unavailable`: 依赖服务不可用
   * - `invalid_argument`: 参数非法
   */
  type ToyDataStatus =
    | 'ok'
    | 'partial'
    | 'unauthorized'
    | 'denied'
    | 'unsupported'
    | 'toy_context_unavailable'
    | 'author_mismatch'
    | 'video_not_found'
    | 'video_invisible'
    | 'unavailable'
    | 'invalid_argument'

  /** 批量结果中单项的状态：与 `ToyDataStatus` 相同，但不会是 `partial`。 */
  type ToyItemStatus = Exclude<ToyDataStatus, 'partial'>

  // ---------------------------------------------------------------------------
  // 作者资料
  // ---------------------------------------------------------------------------

  /** 作者认证信息。`role` / `type` 为后端数字枚举，SDK 未定义其取值含义。 */
  interface AuthorCertification {
    role: number
    title: string
    description: string
    type: number
  }

  /** 充电聚合信息。 */
  interface ChargingSummary {
    /** 充电人数。 */
    count: number
    display?: {
      show: boolean
      text?: string
    }
  }

  /** 粉丝勋章配置。 */
  interface FanMedalConfig {
    /** 勋章名称。 */
    name: string
    /** 是否已开启粉丝勋章。 */
    enabled: boolean
    /** 各等级的亲密度区间；最高等级无上限时 `maxIntimacy` 缺省。 */
    levels: Array<{
      level: number
      minIntimacy: number
      maxIntimacy?: number
    }>
  }

  interface AuthorProfile {
    nickname: string
    avatar: string
    /** 个性签名。 */
    sign: string
    /** 未认证时缺省。 */
    certification?: AuthorCertification
    /** 关注数。 */
    following: number
    /** 粉丝数。 */
    follower: number
    /** 稿件数。 */
    archiveCount: number
    /** 未开通充电时缺省。 */
    charging?: ChargingSummary
    /** 未配置粉丝勋章时缺省。 */
    fanMedal?: FanMedalConfig
    /** 生日，时间戳；未公开时缺省。 */
    birthday?: number
  }

  interface AuthorProfileResp {
    status: ToyDataStatus
    /** `status` 非 `ok` 时缺省。 */
    data?: AuthorProfile
  }

  // ---------------------------------------------------------------------------
  // 作者视频
  // ---------------------------------------------------------------------------

  /** 视频引用：每项只能传 `aid` 或 `bvid` 之一，同时传或都不传会本地抛错。 */
  type AuthorVideoRef =
    | { aid: number; bvid?: never }
    | { bvid: string; aid?: never }

  interface AuthorVideosReq {
    /** 1–50 项；SDK 会按 aid/bvid 去重并保留首次出现顺序。 */
    videos: AuthorVideoRef[]
  }

  interface AuthorVideo {
    aid: number
    bvid: string
    title: string
    /** 封面地址，SDK 已归一化 CDN 域名。 */
    cover: string
    description: string
    /** 发布时间，时间戳。 */
    publishTime: number
    /** 总时长，单位由后端定义。 */
    duration: number
    /** 分区名称。 */
    partition?: string
    /** 分 P 列表。 */
    pages: Array<{
      page: number
      title: string
      duration: number
    }>
    /** 稿件统计数据。 */
    stat: {
      view: number
      like: number
      coin: number
      favorite: number
      share: number
      comment: number
      danmaku: number
    }
    /** 付费相关标记。 */
    pay: {
      /** 是否充电专属。 */
      chargingPay: boolean
      /** 是否付费稿件。 */
      paid: boolean
    }
    /** 所属合集 id；不属于任何合集时缺省。 */
    seasonId?: number
    /** 排行信息；无排行数据时缺省。 */
    rank?: {
      now: number
      highest: number
    }
  }

  interface AuthorVideoItem {
    /** 回显本次请求传入的引用，用于与请求项对应。 */
    ref: AuthorVideoRef
    status: ToyItemStatus
    /** `status` 非 `ok` 时缺省（如作者未参与该视频创作、视频不可见）。 */
    data?: AuthorVideo
  }

  interface AuthorVideosResp {
    /** 整体状态；部分项失败时为 `partial`。 */
    status: ToyDataStatus
    items: AuthorVideoItem[]
  }

  /**
   * 按发布时间段取视频的时间范围，unix 秒，闭区间。两项都可以不传：
   * `end` 默认当前时间，`start` 默认 `end` 往前 365 天。跨度不超过 366 天。
   */
  interface AuthorVideoRangeReq {
    start?: number
    end?: number
  }

  /** 时间段视频列表项。精简结构：没有简介、分区、分 P、付费与排行信息。 */
  interface AuthorRangeVideo {
    aid: number
    bvid: string
    title: string
    /** 封面地址，SDK 已归一化 CDN 域名。 */
    cover: string
    /** 发布时间，unix 秒。 */
    publishTime: number
    /** 总时长，秒。 */
    duration: number
    /** 统计数据，口径同 `AuthorVideo['stat']`。 */
    stat: AuthorVideo['stat']
    /** 是否联合投稿。 */
    isCooperation: boolean
  }

  interface AuthorVideoRange {
    /** 按发布时间正序，最多 50 条；时间段内没有视频时为空数组。 */
    items: AuthorRangeVideo[]
    /**
     * 时间段内是否还有后续视频。为 `true` 时 `items` 可能少于 50 条。
     * 续取：下一次 `start` 填本批最后一条的 `publishTime`，`end` 沿用首次请求的值，结果按 `bvid` 去重。
     */
    hasMore: boolean
  }

  // ---------------------------------------------------------------------------
  // 作者互动关系
  // ---------------------------------------------------------------------------

  interface AuthorRelation {
    /** 当前访问用户是否已关注该作者。 */
    isFollowing: boolean
    /** 当前访问用户是否就是该 Toy 作者本人。 */
    isAuthor: boolean
    /** 是否为老粉。 */
    isOldFan: boolean
    /** 是否持有该作者的粉丝勋章。 */
    hasFanMedal: boolean
    /** 勋章名称；无勋章时缺省。 */
    fanMedalName?: string
    /** 勋章等级；无勋章时缺省。 */
    fanMedalLevel?: number
    /** 勋章是否处于点亮状态；无勋章时缺省。 */
    isFanMedalActive?: boolean
    /** 当前是否正在对该作者进行包月充电。 */
    isCharging: boolean
    /** 关注时间，时间戳；未关注时缺省。 */
    followTime?: number
  }

  interface AuthorRelationResp {
    status: ToyDataStatus
    /** `status` 非 `ok` 时缺省。 */
    data?: AuthorRelation
  }

  // ---------------------------------------------------------------------------
  // 视频互动数据
  // ---------------------------------------------------------------------------

  /**
   * 用 `aids` 或 `videos` 指定稿件，二者只能给其中一个（都给或都不给会本地抛错）。
   * `aids` 只收 aid；`videos` 与 `AuthorVideosReq` 同口径，每项 aid / bvid 二选一，
   * bvid 由服务端换算成 aid。
   */
  type VideoUserActionsReq =
    | { aids: number[]; videos?: never }
    | { videos: AuthorVideoRef[]; aids?: never }

  interface VideoUserActionItem {
    aid: number
    /** 该视频的 BV 号，恒返回。 */
    bvid: string
    /** 请求走 `videos` 时回显对应请求项，便于把结果对回自己传入的标识；走 `aids` 时缺省。 */
    ref?: AuthorVideoRef
    status: ToyItemStatus
    /** 是否已点赞；`status` 非 `ok` 时缺省。 */
    liked?: boolean
    /** 已投币数；`status` 非 `ok` 时缺省。 */
    coinCount?: number
    /** 是否已收藏；`status` 非 `ok` 时缺省。 */
    favorited?: boolean
  }

  interface VideoUserActionsResp {
    /** 整体状态；部分项失败时为 `partial`。 */
    status: ToyDataStatus
    items: VideoUserActionItem[]
  }

  // ---------------------------------------------------------------------------
  // 充电档位
  // ---------------------------------------------------------------------------

  interface ChargeUnlockReq {
    /**
     * 档位门槛金额，**单位：分**（1200 = 12 元）。全链路同一单位，不做换算；
     * 按「元」传会让门槛差 100 倍，这是本能力最容易出的故障。
     *
     * 只接受正整数，上限由平台控制（超限返回 `invalid_argument`）。
     */
    minPrice: number
  }

  interface ChargeUnlock {
    /** 当前访问用户是否已达到该档位（作者本人恒 `true`）。 */
    unlocked: boolean
  }

  interface ChargeUnlockResp {
    /**
     * `ok` 之外的状态都**不是**「未解锁」：`unavailable` 是没查成（充电侧抖动），
     * `unauthorized` 是未登录，`denied` 是用户未同意读取互动关系，
     * `unsupported` 是当前环境（预览态、外部手机浏览器、旧客户端或非 shell 渲染模式）不支持。
     */
    status: ToyDataStatus
    /** `status` 非 `ok` 时缺省。 */
    data?: ChargeUnlock
  }

  interface OpenChargePanelReq {
    /** 默认选中的档位金额，**单位：分**，与 `ChargeUnlockReq.minPrice` 同口径。 */
    minPrice: number
  }


  // ---------------------------------------------------------------------------
  // 年报数据
  // ---------------------------------------------------------------------------

  interface AnnualReportReq {
    /** 期数，四位年份字符串，如 `'2026'`。传数字或其他格式本地抛 `invalid_param`。 */
    edition: string
  }

  /** 见证时刻里的直播场次。 */
  interface AnnualReportLive {
    /** 场次 ID。 */
    live_key: string
    /** 直播间长号。 */
    room_id: number
    /** 直播间**当前**标题，不是该场次开播时的标题。 */
    title: string
    /** 直播间**当前**封面，不是该场次开播时的封面。 */
    cover: string
    /** 直播间跳转地址。 */
    jump_url: string
    /** 场次状态：`0` 已关播无回放，`1` 直播中，`2` 已关播有回放。 */
    status: number
    /** 回放稿件 BV 号；没有回放时缺省。 */
    replay_bvid?: string
  }

  /**
   * 见证时刻条目，按优先级升序、最多 5 条。`type`：`1` 最晚投稿、`2` 最长视频、
   * `3` 人气最高直播、`4` 播放最高、`5` 最近一次每周必看收录、`6` 最近一次上过热门、
   * `7` 点赞最高、`8` 投币最多。
   */
  interface AnnualReportHotArch {
    type: number
    /** 视频条目的视频信息，结构同 `getAuthorVideos` 的 `data`；直播条目或视频已删除、不可见时缺省。 */
    video?: AuthorVideo
    /** 视频条目为观众第一次看这个视频的日期，直播条目为该场直播的开播日期；unix 秒，没有时缺省。 */
    watch_date?: number
    /** 直播条目（`type === 3`）的场次信息；视频条目或场次不存在时缺省。 */
    live?: AnnualReportLive
  }

  interface AnnualReportFanMedal {
    /** 勋章名称。 */
    name: string
    /** 勋章等级。 */
    level: number
    /** 是否点亮。 */
    is_light: boolean
  }

  /** 当前观众与 Toy 作者的直播粉丝关系。为实时数据，不是年度统计值。 */
  interface AnnualReportFans {
    /** 粉丝勋章；未持有时为 `null`。 */
    medal: AnnualReportFanMedal | null
    /** 大航海等级：`0` 无，`1` 总督，`2` 提督，`3` 舰长。 */
    guard_level: number
    /** 大航海陪伴天数（累计值），`0` 表示从未陪伴。 */
    accompany_days: number
  }

  /** 年报对象「TA」。 */
  interface AnnualReportTarget {
    /** 昵称；暂时获取不到时为空字符串。 */
    nickname: string
    /** 头像；暂时获取不到时为空字符串。 */
    avatar: string
  }

  /**
   * 当前观众对年报对象「TA」的年报数据。字段名使用 snake_case，与其他能力的驼峰命名不同。
   *
   * 值为 `null` 表示该项对当前观众不适用，或对应视频已删除、不可见，请按缺省展示。
   * 例如年度挚爱 UP 没有直播间互动类指标，年度挚爱主播没有视频类指标。
   * 日期均为 unix 秒（北京时间当日 00:00:00）。`*_video` 的结构同 `getAuthorVideos` 的 `data`。
   */
  interface AnnualReport {
    /** 年报对象「TA」：一般是当前 Toy 的作者，官方年报 Toy 中是观众的年度挚爱。暂时获取不到时为 `null`。 */
    target: AnnualReportTarget | null
    /** 本期第一次看 TA 的日期。 */
    first_watch_date: number | null
    /** 第一次看的那个视频。 */
    first_watch_video: AuthorVideo | null
    /** 全年观看 TA 的时长，单位分钟。 */
    watch_duration: number
    /** 观看时长排名百分位，0 ~ 99.99，保留 2 位小数，越大越靠前。 */
    watch_percentile: number
    /** 有观看记录的自然月数，1 ~ 12。 */
    watch_month_cnt: number
    /** 看 TA 的时长占你在 B站总时长的比例，0 ~ 1，保留 4 位小数。 */
    duration_ratio: number
    /** 考古了 TA 多少条旧作（本期之前发布的视频）。 */
    old_arch_cnt: number | null
    /** 看过的最早一条视频的发布日期。 */
    oldest_arch_date: number | null
    /** 看过的最早一条视频。 */
    oldest_arch_video: AuthorVideo | null
    /** 追更了 TA 多少条本期新视频。 */
    chase_arch_cnt: number | null
    /** 进入 TA 直播间的场次数。 */
    live_join_cnt: number
    /** TA 本期公开投稿数。 */
    up_arch_cnt: number | null
    /** TA 本期开播次数。 */
    up_live_cnt: number
    /** N 刷视频：看了 3 次及以上的视频中次数最多的那个；没有时为 `null`。 */
    n_watch_video: AuthorVideo | null
    /** 最近一次看 N 刷视频的日期。 */
    n_watch_last_date: number | null
    /** N 刷次数，最小 3。 */
    n_watch_cnt: number | null
    /** 本期为 TA 点赞次数。 */
    likes_cnt: number | null
    /** 本期为 TA 充电次数。 */
    elec_cnt: number | null
    /** 本期为 TA 投币枚数。 */
    coin_cnt: number | null
    /** 直播间互动次数，仅年度挚爱主播有。 */
    interact_cnt: number | null
    /** 你的评论 / 弹幕被 TA 点赞的次数。 */
    up_like_cnt: number | null
    /** 你的评论 / 弹幕被 TA 回复的次数。 */
    up_reply_cnt: number | null
    /** 你和 TA 共同的兴趣领域名；没有共同领域时为空字符串。 */
    up_main_area: string | null
    /** 共同领域里你看过的 TA 播放量最高的视频。 */
    resonance_video: AuthorVideo | null
    /** 见证时刻；没有时为空数组。 */
    hot_arch_list: AnnualReportHotArch[]
    /** 直播粉丝关系；暂时获取不到时为 `null`。 */
    fans: AnnualReportFans | null
  }

  // ---------------------------------------------------------------------------
  // 排行榜
  // ---------------------------------------------------------------------------

  /** 榜单周期：总榜（永久）/ 月 / 周 / 日。 */
  type RankPeriod = 'all' | 'month' | 'week' | 'day'

  interface SubmitScoreReq {
    /** 榜位，固定 1 ~ 5（含义由 toy 自定义），不传默认 1；非法值本地抛错。 */
    board?: number
    /**
     * 本次成绩的绝对分数，不是增量。整数，取值范围 -16777216 ~ 16777215，
     * 允许 0 与负数；超出范围本地抛错。服务端只保留该榜位的历史最高分。
     */
    score: number
    /**
     * 可选的达成说明：本次成绩靠什么打出来（角色、装备、技能流派、阵容等），
     * 内容格式由 Toy 自定（纯文本或自行编码的 JSON 均可），平台不解析、原样随榜单返回。
     * 最长 200 个字符，按 Unicode 码点计（`Array.from(s).length`，一个 emoji 计 1）；
     * 超长时本地抛 `invalid_param`，整次提交不发出（分数也不写）。
     *
     * 说明与成绩绑定，总 / 月 / 周 / 日四个周期各自判定：
     * - 本次刷新了某周期的纪录：该周期的说明更新为本次的值；本次没带说明则置空；
     * - 本次没刷新（分更低，或同分但更晚）：保留旧说明，本次说明不生效。
     *
     * 说明对所有玩家（含游客）可见，请勿写入隐私信息；含玩家输入时建议先调 `checkInputSafety`。
     * 旧版宿主页不认识该字段时会静默丢弃说明，提交本身不受影响。
     */
    scoreNote?: string
  }

  interface SubmitScoreResp {
    /** 我的总榜（all）历史最高分，已合并本次提交。 */
    score: number
  }

  interface RankListReq {
    /** 榜位，固定 1 ~ 5，不传默认 1。 */
    board?: number
    /** 周期，不传按总榜 `all`。 */
    period?: RankPeriod
    /** 返回名次数量；不传或超上限按后端默认（≤100）。 */
    limit?: number
    /** 为 `true` 时每条带 `scoreNote`；不传则不返回达成说明（`scoreNote` 为空串）。只在要展示说明时传。 */
    withScoreNote?: boolean
  }

  /** 榜单单行：名次 + 历史最高分 + 展示用昵称/头像，不含 uid。 */
  interface RankItem {
    rank: number
    score: number
    nickname: string
    /** 头像地址，SDK 已归一化 CDN 域名。 */
    avatar: string
    /** 该成绩的达成说明（见 `SubmitScoreReq.scoreNote`）；未传 `withScoreNote: true` 或没有说明时为空串，展示时请容忍空值。 */
    scoreNote: string
  }

  /** `getRankInfo` 的返回：榜单 + 参与人数。 */
  interface RankInfoResp {
    /**
     * 参与人数，即当期榜的去重参与人数：同一用户只算一次；游客不计入；
     * 被作者处置或玩家自己 `clearScore` 清除的成绩不计入；
     * 日 / 周 / 月榜按北京时间切期，新周期从 0 计，总榜 `all` 累计；空榜为 0。
     * 与 `limit` 无关，不受前 100 名限制，可大于 `list.length`。
     * 有数秒级（约 3 秒）服务端缓存延迟，不保证跨玩家强实时一致。
     */
    total: number
    /** 与同参数调用 `getRankList` 的结果一致。 */
    list: RankItem[]
  }

  interface MyRankReq {
    /** 榜位，固定 1 ~ 5，不传默认 1。 */
    board?: number
    /** 周期，不传按总榜 `all`。 */
    period?: RankPeriod
    /** 为 `true` 时返回 `scoreNote`；不传则为空串。 */
    withScoreNote?: boolean
  }

  interface MyRankResp {
    /** 是否已上榜。分数允许 0 / 负，判断是否上榜必须用本字段，不能用 `score`。 */
    ranked: boolean
    /** 我的名次，从 1 起，唯一不并列（同分先达成者靠前）；未上榜为 0。 */
    rank: number
    /** 我的历史最高分；未上榜为 0。 */
    score: number
    /** 我的最高分对应的达成说明；未传 `withScoreNote: true`、没有说明或未上榜时为空串。 */
    scoreNote: string
  }

  interface ClearScoreReq {
    /**
     * 要清除的榜位，可一次传多个（如 `[1, 3]`），每个固定 1 ~ 5；
     * 不传或空数组按榜位 1，重复值自动去重，任一非法本地抛错。
     */
    boards?: number[]
  }

  // ---------------------------------------------------------------------------
  // 玩家输入内容检测
  // ---------------------------------------------------------------------------

  /**
   * 检测判定，只有三态：
   * - `ok`：通过，内容可用；
   * - `rejected`：命中拦截，内容不可用（不返回命中的词、位置与规则）；
   * - `unavailable`：检测没跑成。**不等于通过**，请提示玩家稍后再试。
   */
  type InputSafetyStatus = 'ok' | 'rejected' | 'unavailable'

  interface CheckInputSafetyReq {
    /** 待检测文本，非空且 ≤16384 字节（UTF-8，一个汉字算 3 字节）。 */
    text: string
    /**
     * 可选业务标记，用于区分昵称 / 留言等不同入口，**不参与判定**。
     * 字符集仅 `[A-Za-z0-9_.:-]`、≤64 字节，因此不能用中文。
     */
    scene?: string
  }

  interface CheckInputSafetyResp {
    status: InputSafetyStatus
    /** 等价于 `status === 'ok'`；`rejected` 与 `unavailable` 均为 `false`。 */
    passed: boolean
  }

  // ---------------------------------------------------------------------------
  // 媒体能力（摄像头 / 麦克风）
  // ---------------------------------------------------------------------------

  /**
   * 申请摄像头的可选项，仅 `requestCamera` 使用。
   *
   * 只接受 `facingMode` 一个字段：传入其他字段、或传非普通对象（数组 / 字符串 / null 等）
   * 时 SDK 本地抛错。`requestMicrophone` 不接受任何参数。
   */
  interface MediaRelayOptions {
    /** 摄像头朝向：`'user'` 前置、`'environment'` 后置。不传默认前置。 */
    facingMode?: 'user' | 'environment'
  }

  // ---------------------------------------------------------------------------
  // window.toy 的公开 API 面
  // ---------------------------------------------------------------------------

  interface Toy {
    /**
     * 判断当前环境是否支持指定能力。传能力名（如 `'saveImageToAlbum'`）即可，
     * 带不带 `toy.` 前缀都能匹配。
     *
     * 端外 Web 不支持 `saveImageToAlbum` / `saveMediaToAlbum` / `share` / `sharePicture` / `closeBrowser`、容器控制能力
     * `onContainerChange` / `getContainerState` / `setContainerMode`、播放器控制能力
     * `onPlayerChange` / `getPlayerState` / `setPlayerState` 以及 `onPageClose`，其余能力两端一致
     * （二维码 `getQrCode` 两端均可用）。
     */
    isSupport(ability: string): Promise<boolean>

    /**
     * 跳转到指定页面。
     *
     * 必须在用户手势事件（如 click）中调用：SDK 会检查 `navigator.userActivation`，
     * 无有效用户激活时抛错。端内为原生跳转，端外新开标签页。
     * 商品跳转返回成功表示已发起跳转，商品资格校验结果由交易落地页展示。
     *
     * Toy 仅支持跳转到 B站站内页面，禁止任何站外跳转：`<a target="_blank">` 外链、
     * `window.open`、提交到外站的表单等会被发布审核或运行态拦截。站内跳转请统一使用 `toy.navigate`。
     */
    navigate(req: NavigateReq): Promise<void>

    /**
     * 保存图片到系统相册。**仅 B站 App 内可用**，Web 端调用直接抛错。
     *
     * Web 端请改用标准浏览器下载能力（`<a download>` 或 canvas blob URL，需用户点击触发）。
     */
    saveImageToAlbum(req: SaveImageReq): Promise<SaveImageResp>

    /**
     * 保存图片 / GIF / 视频到系统相册。**仅 B站 App 内可用**，Web 端 reject 为 `unsupported`。
     *
     * 能力判断：`isSupport('saveMediaToAlbum')` 为 `true` 表示客户端支持视频；老客户端为 `false`，
     * 此时 `type: 'image'` 自动降级走 `saveImageToAlbum`，`type: 'video'` 立即 reject 为 `unsupported`。
     *
     * 失败时 Promise reject，`error.type` 为粗分类，`error.saveReason` 为具体原因：
     * `unsupported` 端或客户端版本不支持；`permission_denied` 用户拒绝相册权限；`user_cancelled` 用户取消；
     * `format_unsupported` 设备相册不支持该格式（如 iOS 的 webm）；`too_large` 超出体积上限；
     * `download_failed` 下载 url 失败；`write_failed` 写入相册失败；`timeout` 180 秒内未完成。
     * 完成、失败、取消、超时都会结束 Promise。
     */
    saveMediaToAlbum(req: SaveMediaReq): Promise<SaveMediaResp>

    /**
     * 拉起 B站 App 的分享面板。**仅 B站 App 内可用**，Web 端调用直接抛错。
     *
     * 只传相对当前 Toy 的 `path`，完整分享链接由平台生成，
     * 避免分享链接被伪造指向其他 Toy 或外部站点。`path` 越界抛 `invalid_param`，
     * 页面不在 `/toy/<slug>/` 路径下时抛 `unsupported`。
     */
    share(req: ShareReq): Promise<void>

    /**
     * 生成指向当前 Toy 内某个页面的二维码，返回可直接用作 `img.src` 的 PNG base64 图片。
     * **App 端和 Web 端都可用**。
     *
     * 用途不限于分享：跨设备接力（PC 上扫码到手机继续玩）、结算页海报、线下展示都适用。
     * 区别于 `share`，本方法不拉起分享面板，而是把链接编码成二维码交给 Toy 自行展示。
     * 两个入参都可省略：`toy.getQrCode()` 即当前 Toy 首页的二维码。
     *
     * 只能编码当前 Toy 内的页面链接，不能编码任意文本：二维码内容同样由平台生成，
     * Toy 不能自行指定完整 URL。如需为任意字符串生成二维码，请自行在 Toy 内
     * 打包二维码库。`path` 越界或 `size` 非法抛 `invalid_param`，
     * 页面不在 `/toy/<slug>/` 路径下时抛 `unsupported`。
     */
    getQrCode(req?: QrCodeReq): Promise<QrCodeResp>

    /**
     * 分享图片本身，拉起原生分享面板。**仅 B站 App 内可用**，Web 端调用直接抛错。
     *
     * 与 `share` 的区别：`share` 分享的是链接，图片只作卡片配图；`sharePicture`
     * 分享的就是这张图，适合成绩海报、表情包等场景。
     */
    sharePicture(req: SharePictureReq): Promise<void>

    /** 关闭当前 WebView 容器。**仅 B站 App 内可用**，Web 端调用直接抛错。 */
    closeBrowser(): Promise<void>

    /**
     * 获取当前登录用户的头像、昵称、主站账号等级（`level`，0–6）与当前 Toy 内的稳定假名标识。
     *
     * 等级门槛示例：`const { level } = await toy.getUserProfile()` 后，`level === undefined` 按「拿不到等级」处理，`level < 2` 时提示需要 LV2。
     * 已授权过 getUserProfile 的用户不会因为新增 level 重新弹窗。
     * Web 端降级与本方法其他字段一致：站内已登录正常返回；未登录 reject `not_logged_in`；外部手机浏览器先引导打开 B站 App 再 reject `unsupported`。
     *
     * OpenID 模式启用后，已有未过期的 profile v1/v2 授权会直接复用，不重复弹窗；没有有效授权时，首次调用需由用户手势触发，并由平台展示“获取你的昵称、头像、账号等级和当前 Toy 内用户标识”固定的用户数据确认弹窗（Toy 不能自定义弹窗内容），接受后写入 v2 授权。模式关闭时省略 toyOpenId。
     * 用户拒绝、未登录或在外部手机浏览器中调用时 Promise reject（外部浏览器会先引导打开 B站 App）。用户资料确认统一使用正文“你的 B站昵称、头像、账号等级和仅用于当前 Toy 的用户标识，将用于当前 Toy 内展示、关联数据和判断玩法条件；不会向 Toy 提供你的 UID，也不能用于跨 Toy 识别。”，不区分 v1/v2 文案配置。`toyOpenId` 仅用于当前 Toy 内关联用户，不得写入埋点或公开日志。
     */
    getUserProfile(): Promise<UserProfileResp>

    /**
     * 获取当前登录用户在当前 Toy 内的身份令牌，供 Toy 自建的服务端（联机、第三方服务）确认「这个请求确实来自这个用户」。
     * `toyOpenId` 是公开的稳定标识，别人也能看到；只凭 `toyOpenId` 不能证明身份，要用本令牌。
     *
     * 仅已开通「外部服务访问」能力的 Toy 可用，否则 reject 为 `unsupported`（`isSupport('getIdentityToken')` 只表示 SDK 有此能力）。
     * 用户数据确认与 `getUserProfile` 共用同一份：已确认过不再弹窗；未确认时首次调用需由用户手势触发并弹出同一个确认框。
     * 用户拒绝 reject 为 `user_denied`，未登录 `not_logged_in`，外部手机浏览器 `unsupported`（先引导打开 B站 App）。
     *
     * 令牌是平台签名的 JWT（ES256），Toy 的服务端二选一验证：
     * 1. **本地验签（推荐）**：用任意 JWT 库加载公钥 `https://api.bilibili.com/x/toy/open/identity/jwks`（标准 JWKS，可缓存 5 分钟，按令牌头部 `kid` 选公钥），校验 `alg=ES256`、`iss=https://api.bilibili.com/x/toy`、`aud=toy:<你的 Toy ID>`、`exp` 未过期。通过后 `sub` 就是该用户的 `toyOpenId`。
     * 2. **回源验证**：`GET https://api.bilibili.com/x/toy/open/identity/verify?id=<Toy ID>&token=<令牌>`，不需要 B站登录态。`data.valid` 为 `true` 时同时返回 `toy_open_id`、`toy_id`、`issued_at`、`expires_at`、`jti`；伪造、篡改、过期或属于其他 Toy 的令牌一律只返回 `valid: false`。按来源 IP 与 Toy 限流，量大请用本地验签。
     * 
     * 令牌默认 10 分钟有效，过期后再调一次 `getIdentityToken` 即可。防重放：每个令牌的 `jti` 唯一，服务端可在有效期内记录已用过的 `jti` 拒绝重复提交。不要把只在客户端解析、未经服务端验证的令牌当作可信身份。
     */
    getIdentityToken(): Promise<IdentityTokenResp>

    /**
     * 判断当前访问用户是不是指定小站的站友，用于「仅站友可玩」「站友专属内容 / 加成」。
     * 只能查当前用户自己；不返回 UID、站友编号、加入时间、小站名称等任何其他信息。
     * 不弹用户数据确认框，未登录返回 `anonymous`，不 reject。
     *
     * 典型处理：`member` 放行或展示专属内容；`not_member` 展示加入引导（`navigate({ type: 'tribee', id })`
     * 跳小站首页）；`anonymous` 引导登录；`station_unavailable` 按公开内容降级。
     * 服务多个小站时对每个站各调一次，任一为 `member` 即视为站友。
     *
     * 限制：单个 Toy 每天（北京时间）最多查询 20 个不同小站，同一小站重复查询不额外计数；
     * 超出、调用过于频繁（307044）或平台暂时查不到时 reject 为 `http_error`，
     * **不要**把 reject 当成「不是站友」，建议提示稍后再试。预览态 reject 为 `unsupported`。
     *
     * 结果只用于页面内的体验分流：页面里的返回值可以被篡改，**不要仅凭它发放实物或虚拟权益**。
     */
    getTribeeMembership(req: TribeeMembershipReq): Promise<TribeeMembershipResp>

    /**
     * 获取当前 Toy 作者的公开资料、账号统计、稿件数、充电聚合与粉丝勋章配置。
     * 不能指定作者，固定取当前 Toy 的作者。
     */
    getAuthorProfile(): Promise<AuthorProfileResp>

    /**
     * 批量获取当前 Toy 作者的视频公开信息，含作者以联合投稿（共同创作）身份参与的视频。
     * 作者未参与创作、或对当前用户不可见的视频，对应 item 只返回 `status`，不含 `data`。
     */
    getAuthorVideos(req: AuthorVideosReq): Promise<AuthorVideosResp>

    /**
     * 按发布时间段获取当前 Toy 作者公开的视频，含作者以联合投稿身份参与的视频，
     * 按发布时间正序，每次最多 50 条。不能指定作者，不校验登录态。
     *
     * 直接返回数据（不带 `status`），失败时 Promise reject：参数不合法 `invalid_param`，
     * 服务暂不可用 `http_error`。
     */
    getAuthorVideoRange(req?: AuthorVideoRangeReq): Promise<AuthorVideoRange>

    /**
     * 获取当前访问用户与当前 Toy 作者的关注、老粉、粉丝勋章状态，
     * 以及当前是否正在对该作者进行包月充电。
     *
     * 只校验登录态，不触发用户数据确认弹窗。外部手机浏览器返回 `status: 'unsupported'`
     * 并引导打开 B站 App。
     */
    getAuthorRelation(): Promise<AuthorRelationResp>

    /**
     * 获取当前访问用户对当前作者视频（含作者以联合投稿身份参与的视频）的点赞、投币、收藏状态。
     *
     * 只校验登录态，不触发用户数据确认弹窗。外部手机浏览器返回
     * `status: 'unsupported'` 且 `items` 为空数组。
     */
    getVideoUserActions(req: VideoUserActionsReq): Promise<VideoUserActionsResp>

    /**
     * 读取当前登录用户对 UP 主（通常为当前 Toy 的作者，见返回值 `target`）的年度数据，
     * UP 主可用于制作「粉丝和 UP 主的年度回忆」类 Toy。
     *
     * 因平台存储和计算成本，当前仅提供「用户 - 年度挚爱 UP 主」之间的数据：若 UP 主并非某用户的
     * 年度挚爱 UP 主，通常无法返回数据。制作 Toy 时需考虑访问 Toy 的用户没有该数据的情况。
     * 接口内置了「当前登录用户 - 年度挚爱 UP 主」的关系查询，直接调用即可。
     *
     * 账号首次调用时，平台弹出《年度礼物授权协议》确认框（Toy 不能修改或绕过），用户勾选并同意后
     * 才返回数据。授权按 Toy 记录：当前 Toy 同意后不再弹，其他 Toy 首次调用仍各弹一次。用户拒绝时 Promise reject 为 `user_denied`，
     * 平台随即关闭当前 Toy。用户在年报主活动里已同意过的，不再弹窗。
     *
     * 失败时 Promise reject，可按 `error.type` 区分：`not_logged_in` 未登录；`user_denied` 用户拒绝授权；`age_restricted`
     * 当前用户已实名且未满 14 周岁，平台不提供年报数据；`no_annual_data` 暂无年度数据
     * （平台兜底年报 Toy 中当前用户今年没有年度挚爱，或当前用户与年报对象之间没有数据，作者看自己的 Toy 同样按普通用户处理，
     * 可按 Toy 类型展示不同提示）；`annual_report_offline` 该期年报已下线；`unsupported` 当前环境不支持（预览态、
     * 外部手机浏览器）；`invalid_param` 期数格式错误；`http_error` 服务暂不可用，请展示兜底内容。
     *
     * 年度数据条目较多，可能存在一个用户部分条目数据为空的情况（可空字段为 `null`、数字为 `0`、
     * `hot_arch_list` 为空数组），请提前准备兜底体验。
     *
     * 2026 年年报预计于 2026 年 12 月下旬正式上线，在此之前仅返回示例假数据，仅供制作调试。
     *
     * **年报数据将于 2027 年 3 月 31 日下线**，之后调用会 reject（`http_error`），请提前准备兜底内容。
     */
    getAnnualReport(req: AnnualReportReq): Promise<AnnualReport>

    /**
     * 判断当前访问用户对当前 Toy 作者的包月充电档位是否达到 `minPrice`（单位：分）。
     *
     * 所有 Toy 直接可用，无需开通白名单；预览态恒返回 `status: 'unsupported'`。
     *
     * **门槛口径**：`minPrice` 由你定，传多少就要求用户充到那一档；档位不设下限，
     * 6 元档（`600`）同样能解锁内容。
     * 只有 `status === 'ok'` 时才能读 `data.unlocked`，其余状态一律按未解锁展示
     * 并提示稍后再试，不要放行付费内容。
     */
    getChargeUnlock(req: ChargeUnlockReq): Promise<ChargeUnlockResp>

    /**
     * 拉起当前 Toy 作者的包月充电收银台，默认选中 `minPrice` 档位（单位：分）。
     *
     * **必须在用户手势事件（如 click）的同一个事件里调用**，否则抛 `unsupported`
     * 或被浏览器拦成弹窗。收银台地址由平台生成，Toy 不能自带 URL。
     *
     * resolve 只代表「已拉起」，**不是支付成功回执**，也不带回订单信息。
     * 用户付款后回到 Toy 页面由 `onChargeUnlockChange` 自动确认（也可自己再调一次
     * `getChargeUnlock`）。
     */
    openChargePanel(req: OpenChargePanelReq): Promise<void>

    /**
     * 订阅「充电档位鉴权结果发生变化」，返回取消订阅函数。
     *
     * 页面重新可见（Web 从收银台标签页切回、App 从收银台页返回）时，SDK 自动按
     * **上次 `getChargeUnlock` 的 `minPrice`** 重查一次：`status` 变化，或
     * `status === 'ok'` 时 `unlocked` 翻转，才回调。上游查询失败不回调 ——
     * 不把一次抖动当成「未解锁」。
     *
     * 收到回调请**只改 UI，不要整页刷新**：`location.reload()` 会把作品的内存态
     * （读到第几页、已选分支）清零，读者会被丢回第一页。需要跨刷新保进度请用
     * `setCloudStorage`/`getCloudStorage` 或 localStorage。
     *
     * 前提是页面内已有一次成功的 `getChargeUnlock`（它提供门槛金额与比较基线）。
     */
    onChargeUnlockChange(listener: (result: ChargeUnlockResp) => void): () => void


    /**
     * 读取云存储。不传或传空数组读取当前用户在该 Toy 下的全部数据；
     * 未命中的 key 不出现在结果中。
     *
     * 需用户已登录，按「登录用户 + Toy」双维度隔离。云存储默认已授权，平时不触发用户数据确认；
     * 用户在 App「更多 → 授权管理」中撤回云存档授权后，读取和写入会由平台弹窗请求重新授权：
     * 同意后照常返回（撤回时已清除的数据不会恢复），拒绝则 Promise reject，`error.type` 为
     * `user_denied`。删除不弹窗。
     * key 不满足 `[a-zA-Z0-9_-]{1,128}` 时本地抛错。
     */
    getCloudStorage(keys?: string[]): Promise<Record<string, string>>

    /**
     * 批量写入云存储（upsert），同 key 覆盖旧值。
     *
     * `items` 必须是普通对象（传数组 / 字符串 / null 会本地抛错）。
     * key 只能含字母、数字、下划线、短横线且 ≤128 字节；value 为字符串，
     * 字节上限由服务端校验（存对象请自行 `JSON.stringify`）。
     * 单个 Toy 的 key 数量上限由服务端拦截。用户撤回云存档授权后的行为同 `getCloudStorage`。
     */
    setCloudStorage(items: Record<string, string>): Promise<void>

    /** 批量删除云存储中指定的 key。key 格式非法时本地抛错。 */
    removeCloudStorage(keys: string[]): Promise<void>

    /**
     * 读取共享存档。不传或传空数组读取当前玩家在该存档下的全部数据；
     * 未命中的 key 不出现在结果中。
     *
     * 与云存储的区别在隔离维度：云存储按「登录用户 + 本 Toy」隔离，共享存档按
     * 「登录用户 + 存档」隔离，被授权的多个作者名下全部 Toy 读写同一份数据。
     * `storageId` 形如 `st_` 加 16 位小写字母数字，在创作中心「共享存档」页创建后复制，
     * 格式不符本地抛 `invalid_param`。key 约束与云存储一致。需用户已登录。共享存档与云存储共用
     * 授权管理里的「云存档」授权，撤回后的弹窗与 `user_denied` 行为同 `getCloudStorage`。
     *
     * 作者未被授权该存档时抛 `no_permission`，存档不存在或已被删除时抛 `not_found`，
     * 这两类重试无用。私有云存储的数据不会自动迁移到共享存档。
     */
    getSharedStorage(storageId: string, keys?: string[]): Promise<Record<string, string>>

    /**
     * 批量写入共享存档（upsert），同 key 覆盖旧值。
     *
     * `items` 必须是普通对象；key / value 约束与 `setCloudStorage` 一致。
     * 错误语义同 `getSharedStorage`。
     */
    setSharedStorage(storageId: string, items: Record<string, string>): Promise<void>

    /**
     * 批量删除共享存档中指定的 key。只删当前玩家自己的值，不影响其他玩家。
     * 错误语义同 `getSharedStorage`。
     */
    removeSharedStorage(storageId: string, keys: string[]): Promise<void>

    /**
     * 监听 Toy 容器状态变化。**仅 B站 App 内可用**，Web 端调用直接抛错。
     *
     * 调用后立即返回取消函数，并先收到一次当前完整状态，之后仅在状态变化时收到通知。
     * 多个监听共用同一条端侧通道，不再需要时务必调用返回的取消函数。
     * 想确认模式是否切换成功：先调用本方法监听状态，再调用 `setContainerMode()`；
     * 如果之后收到的状态与你设置的一致，说明切换成功。`changedFields` 仅提示本次
     * 变化字段，收到的 state 始终是完整状态。没有收到变化时无法确认是否成功，
     * 旧客户端可能不支持或不会通知状态变化。
     */
    onContainerChange(listener: ContainerStateListener): () => void

    /**
     * 调用一次即可获取一次当前容器状态。**仅 B站 App 内可用**，Web 端调用直接抛错。
     * 返回值的 `changedFields` 恒为空数组；如果希望在状态变化时自动收到通知，
     * 可再使用 `onContainerChange`。
     */
    getContainerState(): Promise<ToyContainerState>

    /**
     * 原子更新容器方向和沉浸状态。**仅 B站 App 内可用**，Web 端调用直接抛错。
     * 未传字段保持当前状态，两个字段都不传会本地抛 `invalid_param`。方向和沉浸状态
     * 同时变更时请一次传齐，避免页面闪烁。返回的 `Promise<void>` 仅表示调用返回，
     * 不是目标状态成功回执，不能据此当作成功。想确认是否切换成功：先用
     * `onContainerChange()` 监听状态，再调用本方法；如果之后收到的状态与你设置的
     * 一致，说明切换成功，没有收到变化时无法确认是否成功。手机不支持横屏且非沉浸组合；
     * 旧客户端可能不通知状态变化。
     */
    setContainerMode(req: SetContainerModeReq): Promise<void>

    /**
     * 监听宿主视频播放器状态。**仅 B站 App 内可用**，Web 端调用同步抛错。
     *
     * 调用后立即返回取消函数，并先收到一次当前完整状态；之后在起播 / 暂停 / 恢复 /
     * seek / 变速 / 卡顿 / 完播时推送，另有每 10 秒一次心跳。匀速播放期间不推送，
     * 实时进度请按 `ToyPlayerState` 的说明自行插值。只关心播放 / 静音切换时按
     * `changedFields` 过滤。不再需要时务必调用返回的取消函数。
     */
    onPlayerChange(listener: PlayerStateListener): () => void

    /**
     * 调用一次即可获取一次播放器当前完整状态，无需先订阅。**仅 B站 App 内可用**，
     * Web 端调用直接抛错。返回值的 `changedFields` 恒为空数组。
     */
    getPlayerState(): Promise<ToyPlayerState>

    /**
     * 原子更新播放位置、播放 / 暂停与静音。**仅 B站 App 内可用**，Web 端调用直接抛错。
     *
     * 只传需要改的字段，未传项保持当前状态。多项同时变更务必一次调用，
     * 分多次调用会产生可观测的中间态。`position` 超出总时长时由端侧处理。
     */
    setPlayerState(req: SetPlayerStateReq): Promise<void>

    /**
     * 监听页面关闭，端侧在销毁 WebView 前发出通知。**仅 B站 App 内可用**，
     * Web 端调用同步抛错。
     *
     * **不保证送达**：端侧不等待回执即销毁 WebView，回调可能来不及执行。
     * 不能作为唯一的存档时机，需要持久化的数据应在产生时就写入。
     * 通知是一次性的，关闭后才注册的监听不会补收。
     */
    onPageClose(listener: PageCloseListener): () => void

    /**
     * 上报分数到排行榜。需用户已登录，首次提交前由平台完成用户数据确认。
     * 按「toy + 榜位 + 周期」隔离，同榜位只保留历史最高分，本次更低不覆盖。
     * 返回值已是最新总榜最高分；榜单与其他玩家侧可见有数秒级（约 3 ~ 5 秒）缓存延迟，结算后可直接展示本次成绩。
     */
    submitScore(req: SubmitScoreReq): Promise<SubmitScoreResp>

    /**
     * 读取榜单，游客可读。返回前 `limit` 名，固定从高到低；
     * 同分时先达成者靠前，名次唯一、不并列。
     * 榜单有数秒级（约 3 秒）服务端缓存延迟，不保证跨玩家实时同步，请勿高频轮询。
     */
    getRankList(req?: RankListReq): Promise<RankItem[]>

    /**
     * 读取榜单并返回参与人数，游客可读。参数与 `getRankList` 相同，
     * `list` 与同参数 `getRankList` 的结果一致，`total` 为当期榜去重参与人数（见 `RankInfoResp.total`）。
     * 只需要榜单时用 `getRankList` 即可。宿主页版本过旧不支持时 reject，`type` 为 `unsupported`；
     * 此时 `isSupport('getRankInfo')` 仍可能返回 true（能力由 SDK 声明，宿主页版本只在调用时才能判断），
     * 需要降级的作品应捕获 `unsupported` 后改用 `getRankList`。
     * 榜单与 `total` 有数秒级（约 3 秒）服务端缓存延迟，请勿高频轮询。
     */
    getRankInfo(req?: RankListReq): Promise<RankInfoResp>

    /**
     * 查询我在指定榜单的排名。需用户已登录；是否上榜必须用 `ranked` 判断。
     * 有数秒级（约 3 ~ 5 秒）服务端缓存延迟：本人 `submitScore` 刷新纪录或 `clearScore` 后会尽快刷新本人结果，他人超越引起的名次变动仍有数秒延迟。
     */
    getMyRank(req?: MyRankReq): Promise<MyRankResp>

    /**
     * 清除当前登录用户本人在指定榜位的成绩（总 / 月 / 周 / 日榜一并清除）。需用户已登录。
     * 用于 Toy 依据自己的数据判定该玩家分数不合理时撤销其成绩；只能清本人，不能指定他人。
     * 成功无返回内容（未上榜或重复清除也是成功）；清除失败时 Promise reject。
     * 清除后玩家仍可重新提交。
     */
    clearScore(req?: ClearScoreReq): Promise<void>

    /**
     * 检测玩家输入的文本是否可以展示，用于昵称、留言、涂鸦标题这类会被其他
     * 玩家看到的内容。需用户已登录，不触发用户数据确认弹窗。
     *
     * **无需在平台侧申请权限点，所有 Toy 直接可用**，`isSupport('checkInputSafety')`
     * 为 `true` 即可调用。
     *
     * 返回只有 `ok` / `rejected` / `unavailable` 三态，**`unavailable` 不等于通过**。
     * 刻意不返回命中的词、位置、规则与供应商信息，因此无法在 Toy 内标出
     * 「哪几个字有问题」。
     *
     * 有调用配额：请在玩家**提交**内容时检测，不要每次按键都调用；命中限流会
     * 抛错（`error.code === 307044`），而不是返回 `unavailable`。
     */
    checkInputSafety(req: CheckInputSafetyReq): Promise<CheckInputSafetyResp>

    /**
     * 大模型：用作者在发布后台「AI 接口」为本 Toy 托管的 API 调用（非流式）。
     * Toy 拿不到任何 API Key、厂商与模型信息。`isSupport('llmChat')` 为 `false` 的旧环境不要调用。
     *
     * - 需玩家已登录；`messages` 最多 50 条、合计 20000 字符，至少含一条 `user`；
     *   `maxTokens` 1–2048（默认 2048），`temperature` 0–2。
     * - 传入的全部消息会过平台内容审核，不通过抛 `content_rejected`；**模型输出不经平台审核**，
     *   请在 system 提示词里约束模型的输出。
     * - 作者为每个 Toy 设了每位玩家每分钟次数和每天总次数：前者超出抛 `rate_limited`，
     *   后者用完抛 `up_quota_exceeded`（北京时间次日 0 点恢复）。
     * - 作者没开放或已关闭时抛 `no_credential`；作者的 API 失效 / 欠费 / 模型下线时抛
     *   `invalid_key` / `insufficient_quota` / `model_unavailable`。
     * - 不在预览页可用（预览拿不到 Toy id）。
     *
     * 失败抛 {@link LlmError}，用 `error.llmCode` 区分原因，`error.message` 是可直接展示给玩家的提示。
     */
    llmChat(req: LlmChatReq): Promise<LlmChatResp>

    /**
     * 申请摄像头，返回浏览器原生的实时 `MediaStream`（视频轨），可直接赋给
     * `<video>` 的 `srcObject` 渲染，或交给 canvas / WebGL 逐帧处理。
     *
     * **必须由用户点击等手势事件直接触发**：SDK 会检查 `navigator.userActivation`，
     * 无有效用户激活时抛错。首次申请由平台展示摄像头业务授权弹窗，同意后按
     * 「登录用户 + Toy」记录（换设备不用再次同意），后续不重复展示；用户可在 App
     * 「更多 → 授权管理」中撤回，撤回后再次申请会重新弹窗。随后仍会由 App 或浏览器
     * 展示系统权限框（系统权限按设备，由系统管理）。
     *
     * `options` 只接受 `facingMode`，多传字段或传非普通对象会本地抛错。
     * 用户拒绝业务授权、系统拒绝、设备缺失或被占用时 Promise reject，
     * `error.name` 为 `BusinessDenied` / `NotAllowedError` / `NotFoundError` /
     * `NotReadableError` / `AbortError` 等标准错误名。
     *
     * 使用结束后必须调用 `toy.stopMedia(stream)` 释放设备，否则摄像头保持占用。
     */
    requestCamera(options?: MediaRelayOptions): Promise<MediaStream>

    /**
     * 申请麦克风，返回浏览器原生的**实时** `MediaStream`（音频轨）。
     *
     * 注意返回值的性质：它是可持续读取的实时音频流，**不是录音文件**
     * （没有 Blob / 本地路径），**也不是音量数值**。要得到录音文件或音量，
     * 用浏览器原生 API 在这个流上自行处理，SDK 不提供这两项能力：
     * - **录音**：用原生 `MediaRecorder` 接收本流并收集数据，自行编码成文件。
     * - **获取声音大小**：用原生 `AudioContext` 创建 `AnalyserNode`，把本流接入后
     *   读取频域 / 时域数据自行换算音量。
     *
     * **必须由用户点击等手势事件直接触发**：SDK 会检查 `navigator.userActivation`，
     * 无有效用户激活时抛错。首次申请由平台展示麦克风业务授权弹窗（与摄像头分别
     * 独立授权），同意后按「登录用户 + Toy」记录，可在授权管理中撤回；随后仍会由
     * App 或浏览器展示系统权限框。
     *
     * 不接受任何参数，传参会本地抛错。被拒 / 采集失败时的 `error.name` 同
     * `requestCamera`。使用结束后必须调用 `toy.stopMedia(stream)` 释放设备。
     */
    requestMicrophone(): Promise<MediaStream>

    /**
     * 释放摄像头 / 麦克风：停止该流对应的会话，并关闭采集设备
     * （摄像头指示灯熄灭）。
     *
     * 参数必须是 `requestCamera` / `requestMicrophone` 返回的那个 `MediaStream`
     * 实例（SDK 以流对象为句柄定位会话），传入其他值本地抛错；传入已释放或非本
     * SDK 产生的流不会报错，直接静默返回。
     *
     * 摄像头与麦克风各自的流需要分别调用释放。
     */
    stopMedia(stream: MediaStream): Promise<void>
  }

  /** 大模型统一错误码（与服务端同步）。 */
  type LlmErrorCode =
    | 'no_credential' // 作者未为本 Toy 开放 AI 接口
    | 'not_login' // 未登录
    | 'invalid_key' // 作者的 API Key 无效、过期或已被厂商删除
    | 'insufficient_quota' // 作者的 API 账户余额不足或欠费
    | 'model_unavailable' // 所选模型下线或不可用
    | 'vendor_rate_limited' // 模型厂商限流
    | 'rate_limited' // 超过每位玩家每分钟次数或平台频率限制
    | 'up_quota_exceeded' // 本 Toy 今天的总次数已用完
    | 'content_rejected' // 输入未通过内容审核
    | 'vendor_error' // 模型服务暂时不可用
    | 'bad_request' // 参数不合法

  interface LlmMessage {
    role: 'system' | 'user' | 'assistant'
    content: string
  }

  interface LlmChatReq {
    messages: LlmMessage[]
    maxTokens?: number
    temperature?: number
  }

  interface LlmChatResp {
    content: string
    /** stop / length / content_filter */
    finishReason: string
    usage: { inputTokens: number; outputTokens: number }
  }

  /** llmChat 失败时抛出的错误，继承 ToyError。 */
  interface LlmError extends Error {
    name: 'LlmError'
    type: string
    llmCode: LlmErrorCode
  }
}

// 全局声明。本文件是 ambient 声明文件（没有顶层 import / export），
// 放进项目后 TypeScript 自动加载，`window.toy` 与 `ToySDK.*` 均可直接使用。
interface Window {
  /** Toy JS SDK 实例，由 toy-sdk.js 加载后挂载到全局。 */
  toy: ToySDK.Toy
}

/** Toy JS SDK 实例（等价于 `window.toy`）。 */
declare const toy: ToySDK.Toy
